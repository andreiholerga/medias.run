const COOKIE_NAME = "medias_admin_session";
const SESSION_TTL_SEC = 60 * 60 * 8; // 8 ore
const RATE_WINDOW_SEC = 15 * 60; // 15 minute
const RATE_MAX_ATTEMPTS = 5;
const RATE_LOCK_SEC = 15 * 60; // 15 minute blocare după 5 încercări greșite

const enc = new TextEncoder();

function getAdminPassword(env) {
  return env.ADMIN_PASSWORD || env.DASHBOARD_PASSWORD || "";
}

function getSigningSecret(env) {
  return env.ADMIN_SESSION_SECRET || getAdminPassword(env);
}

function toBase64Url(bytes) {
  let str = "";
  for (const b of new Uint8Array(bytes)) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str) {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function toHex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verifyPassword(given, env) {
  const expected = getAdminPassword(env);
  if (!expected || !given) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(given))),
    crypto.subtle.digest("SHA-256", enc.encode(String(expected))),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

async function sign(payloadB64, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payloadB64));
  return toBase64Url(sig);
}

async function hashClientIp(request, env) {
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim() ||
    "unknown";
  const salt = getSigningSecret(env) || "medias-run";
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(`${ip}:${salt}`));
  return toHex(digest);
}

export async function checkLoginRateLimit(request, env) {
  if (!env.DB) return { blocked: false, retryAfter: 0 };
  const nowSec = Math.floor(Date.now() / 1000);
  const ipHash = await hashClientIp(request, env);
  try {
    const row = await env.DB.prepare(
      "SELECT attempts, window_start, locked_until FROM auth_rate_limits WHERE ip_hash = ?1",
    )
      .bind(ipHash)
      .first();
    if (row && Number(row.locked_until) > nowSec) {
      return { blocked: true, retryAfter: Number(row.locked_until) - nowSec };
    }
    return { blocked: false, retryAfter: 0 };
  } catch (err) {
    if (String(err?.message || "").includes("no such table")) {
      return { blocked: false, retryAfter: 0 };
    }
    throw err;
  }
}

export async function recordLoginFailure(request, env) {
  if (!env.DB) return { blocked: false, retryAfter: 0 };
  const nowSec = Math.floor(Date.now() / 1000);
  const ipHash = await hashClientIp(request, env);
  try {
    const row = await env.DB.prepare(
      "SELECT attempts, window_start, locked_until FROM auth_rate_limits WHERE ip_hash = ?1",
    )
      .bind(ipHash)
      .first();

    const expiredWindow = !row || nowSec - Number(row.window_start) > RATE_WINDOW_SEC;
    const attempts = expiredWindow ? 1 : Number(row.attempts) + 1;
    const windowStart = expiredWindow ? nowSec : Number(row.window_start);
    const lockedUntil = attempts >= RATE_MAX_ATTEMPTS ? nowSec + RATE_LOCK_SEC : 0;

    await env.DB.prepare(
      `INSERT INTO auth_rate_limits (ip_hash, attempts, window_start, locked_until)
       VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT(ip_hash) DO UPDATE SET
         attempts = excluded.attempts,
         window_start = excluded.window_start,
         locked_until = excluded.locked_until`,
    )
      .bind(ipHash, attempts, windowStart, lockedUntil)
      .run();

    // Opportunistic cleanup of stale rate-limit records
    await env.DB.prepare(
      "DELETE FROM auth_rate_limits WHERE locked_until < ?1 AND window_start < ?2",
    )
      .bind(nowSec, nowSec - RATE_WINDOW_SEC * 2)
      .run()
      .catch(() => {});

    return {
      blocked: lockedUntil > nowSec,
      retryAfter: lockedUntil > nowSec ? lockedUntil - nowSec : 0,
    };
  } catch (err) {
    if (String(err?.message || "").includes("no such table")) {
      return { blocked: false, retryAfter: 0 };
    }
    throw err;
  }
}

export async function clearLoginRateLimit(request, env) {
  if (!env.DB) return;
  const ipHash = await hashClientIp(request, env);
  try {
    await env.DB.prepare("DELETE FROM auth_rate_limits WHERE ip_hash = ?1").bind(ipHash).run();
  } catch {
    // Ignore if table not migrated yet
  }
}

export async function createSessionCookie(url, env) {
  const secret = getSigningSecret(env);
  const nowSec = Math.floor(Date.now() / 1000);
  const exp = nowSec + SESSION_TTL_SEC;
  const jti = crypto.randomUUID();
  const payload = { role: "admin", jti, exp };
  const payloadB64 = toBase64Url(enc.encode(JSON.stringify(payload)));
  const sigB64 = await sign(payloadB64, secret);
  const token = `${payloadB64}.${sigB64}`;

  if (env.DB) {
    try {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?1").bind(nowSec),
        env.DB.prepare("INSERT INTO admin_sessions (id, expires_at) VALUES (?1, ?2)").bind(jti, exp),
      ]);
    } catch (err) {
      if (!String(err?.message || "").includes("no such table")) throw err;
    }
  }

  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_TTL_SEC}${secure}`;
}

export function clearSessionCookie(url) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0${secure}`;
}

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return "";
}

async function parseVerifiedPayload(token, env) {
  const secret = getSigningSecret(env);
  if (!secret || !token || !token.includes(".")) return null;
  const [payloadB64, sigB64] = token.split(".");
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = await sign(payloadB64, secret);
  const a = enc.encode(sigB64);
  const b = enc.encode(expectedSig);
  if (a.byteLength !== b.byteLength || !crypto.subtle.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    if (payload?.role !== "admin" || Number(payload.exp) <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

async function verifySessionToken(token, env) {
  const payload = await parseVerifiedPayload(token, env);
  if (!payload) return false;

  if (payload.jti && env.DB) {
    try {
      const nowSec = Math.floor(Date.now() / 1000);
      const row = await env.DB.prepare(
        "SELECT 1 AS ok FROM admin_sessions WHERE id = ?1 AND expires_at > ?2",
      )
        .bind(payload.jti, nowSec)
        .first();
      return Boolean(row);
    } catch (err) {
      if (String(err?.message || "").includes("no such table")) {
        return true;
      }
      throw err;
    }
  }
  return true;
}

export async function revokeSession(request, env) {
  if (!env.DB) return;
  const cookieToken = readCookie(request, COOKIE_NAME);
  if (!cookieToken) return;
  const payload = await parseVerifiedPayload(cookieToken, env);
  if (!payload?.jti) return;
  try {
    await env.DB.prepare("DELETE FROM admin_sessions WHERE id = ?1").bind(payload.jti).run();
  } catch {
    // Ignore if table not migrated yet
  }
}

export async function isAuthorized(request, env) {
  const cookieToken = readCookie(request, COOKIE_NAME);
  if (cookieToken && (await verifySessionToken(cookieToken, env))) {
    return true;
  }
  return false;
}

export function isAuthConfigured(env) {
  return Boolean(getAdminPassword(env));
}
