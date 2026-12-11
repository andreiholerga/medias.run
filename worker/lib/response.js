const enc = new TextEncoder();

export function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...(init.headers || {}),
    },
  });
}

export function slugify(input = "") {
  return String(input)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isSameOrigin(request, url, { requireOrigin = false } = {}) {
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      return new URL(origin).origin === url.origin;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return new URL(referer).origin === url.origin;
    } catch {
      return false;
    }
  }
  return !requireOrigin;
}

export async function readJsonBody(request, maxBytes = 512_000) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > maxBytes) {
    throw Object.assign(new Error("Payload prea mare."), { status: 413 });
  }
  const text = await request.text();
  if (enc.encode(text).byteLength > maxBytes) {
    throw Object.assign(new Error("Payload prea mare."), { status: 413 });
  }
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("JSON invalid."), { status: 400 });
  }
}

export function sanitizeUrl(raw, { allowRelative = true, fieldName = "URL" } = {}) {
  const val = String(raw || "").trim();
  if (!val) return "";
  if (allowRelative && val.startsWith("/") && !val.startsWith("//")) {
    return val;
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return val;
    }
  } catch {
    // Fall through to error
  }
  throw Object.assign(
    new Error(`${fieldName} invalid. Sunt permise doar link-uri http://, https:// sau căi locale (/).`),
    { status: 400 },
  );
}
