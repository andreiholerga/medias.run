const COOKIE_NAME = "medias_admin_session";
const SESSION_TTL_SEC = 60 * 60 * 24; // 24 ore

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

export async function createSessionCookie(url, env) {
  const secret = getSigningSecret(env);
  const payload = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
  };
  const payloadB64 = toBase64Url(enc.encode(JSON.stringify(payload)));
  const sigB64 = await sign(payloadB64, secret);
  const token = `${payloadB64}.${sigB64}`;

  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=${SESSION_TTL_SEC}${secure}`;
}

export function clearSessionCookie(url) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/api; Max-Age=0${secure}`;
}

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return "";
}

async function verifySessionToken(token, env) {
  const secret = getSigningSecret(env);
  if (!secret || !token || !token.includes(".")) return false;
  const [payloadB64, sigB64] = token.split(".");
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = await sign(payloadB64, secret);
  const a = enc.encode(sigB64);
  const b = enc.encode(expectedSig);
  if (a.byteLength !== b.byteLength || !crypto.subtle.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    return payload?.role === "admin" && Number(payload.exp) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

// Acceptă fie cookie-ul de sesiune admin, fie Bearer password (compatibilitate cu /statistici)
export async function isAuthorized(request, env) {
  const cookieToken = readCookie(request, COOKIE_NAME);
  if (cookieToken && (await verifySessionToken(cookieToken, env))) {
    return true;
  }
  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) {
    return verifyPassword(auth.slice(7), env);
  }
  return false;
}

export function isAuthConfigured(env) {
  return Boolean(getAdminPassword(env));
}
