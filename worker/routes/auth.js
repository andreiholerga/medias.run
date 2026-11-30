import {
  clearSessionCookie,
  createSessionCookie,
  isAuthConfigured,
  isAuthorized,
  verifyPassword,
} from "../lib/auth.js";
import { isSameOrigin, json, readJsonBody } from "../lib/response.js";
import { getMediaBucket } from "../lib/storage.js";

export async function handleAuth(request, env, url) {
  if (url.pathname === "/api/auth/me" && request.method === "GET") {
    const authenticated = await isAuthorized(request, env);
    return json(
      {
        authenticated,
        configured: isAuthConfigured(env),
        storage: getMediaBucket(env) ? "r2" : "d1",
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  if (url.pathname === "/api/auth/login" && request.method === "POST") {
    if (!isSameOrigin(request, url)) {
      return json({ error: "forbidden" }, { status: 403 });
    }
    if (!isAuthConfigured(env)) {
      return json(
        { error: "Secretul ADMIN_PASSWORD (sau DASHBOARD_PASSWORD) nu este configurat în Cloudflare." },
        { status: 503, headers: { "cache-control": "no-store" } },
      );
    }
    const body = await readJsonBody(request, 4096);
    const ok = await verifyPassword(body?.password, env);
    if (!ok) {
      return json({ error: "Parolă incorectă." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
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
    if (!isSameOrigin(request, url)) {
      return json({ error: "forbidden" }, { status: 403 });
    }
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
