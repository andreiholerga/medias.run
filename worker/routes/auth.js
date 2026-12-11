import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  clearSessionCookie,
  createSessionCookie,
  isAuthConfigured,
  isAuthorized,
  recordLoginFailure,
  revokeSession,
  verifyPassword,
} from "../lib/auth.js";
import { isSameOrigin, json, readJsonBody } from "../lib/response.js";
import { getMediaBucket } from "../lib/storage.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function handleAuth(request, env, url) {
  if (url.pathname === "/api/auth/me" && request.method === "GET") {
    const authenticated = await isAuthorized(request, env);
    return json(
      authenticated
        ? {
            authenticated: true,
            configured: isAuthConfigured(env),
            storage: getMediaBucket(env) ? "r2" : "d1",
          }
        : {
            authenticated: false,
            configured: isAuthConfigured(env),
          },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  if (url.pathname === "/api/auth/login" && request.method === "POST") {
    if (!isSameOrigin(request, url, { requireOrigin: true })) {
      return json({ error: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
    }
    if (!isAuthConfigured(env)) {
      return json(
        { error: "Secretul ADMIN_PASSWORD (sau DASHBOARD_PASSWORD) nu este configurat în Cloudflare." },
        { status: 503, headers: { "cache-control": "no-store" } },
      );
    }

    const rate = await checkLoginRateLimit(request, env);
    if (rate.blocked) {
      const mins = Math.max(1, Math.ceil(rate.retryAfter / 60));
      return json(
        { error: `Prea multe încercări eșuate. Încearcă din nou peste ${mins} min.` },
        {
          status: 429,
          headers: {
            "retry-after": String(rate.retryAfter),
            "cache-control": "no-store",
          },
        },
      );
    }

    const body = await readJsonBody(request, 4096);
    const ok = await verifyPassword(body?.password, env);
    if (!ok) {
      const failState = await recordLoginFailure(request, env);
      await sleep(350);
      if (failState.blocked) {
        const mins = Math.max(1, Math.ceil(failState.retryAfter / 60));
        return json(
          { error: `Prea multe încercări eșuate. Cont blocat temporar ${mins} min.` },
          {
            status: 429,
            headers: {
              "retry-after": String(failState.retryAfter),
              "cache-control": "no-store",
            },
          },
        );
      }
      return json({ error: "Parolă incorectă." }, { status: 401, headers: { "cache-control": "no-store" } });
    }

    await clearLoginRateLimit(request, env);
    const cookie = await createSessionCookie(url, env);
    return json(
      { authenticated: true, storage: getMediaBucket(env) ? "r2" : "d1" },
      {
        headers: {
          "set-cookie": cookie,
          "cache-control": "private, no-store",
        },
      },
    );
  }

  if (url.pathname === "/api/auth/logout" && request.method === "POST") {
    if (!isSameOrigin(request, url, { requireOrigin: true })) {
      return json({ error: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
    }
    await revokeSession(request, env);
    return json(
      { authenticated: false },
      {
        headers: {
          "set-cookie": clearSessionCookie(url),
          "cache-control": "private, no-store",
        },
      },
    );
  }

  return null;
}
