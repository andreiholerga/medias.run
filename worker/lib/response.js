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

export function isSameOrigin(request, url) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === url.host;
  } catch {
    return false;
  }
}

export async function readJsonBody(request, maxBytes = 512_000) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > maxBytes) {
    throw Object.assign(new Error("Payload prea mare."), { status: 413 });
  }
  try {
    return await request.json();
  } catch {
    throw Object.assign(new Error("JSON invalid."), { status: 400 });
  }
}
