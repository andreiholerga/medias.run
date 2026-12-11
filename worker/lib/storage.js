const ALLOWED_IMAGES = new Set(["image/webp", "image/jpeg", "image/png", "image/avif"]);
const MAX_R2_BYTES = 5 * 1024 * 1024; // 5 MB (articole/concursuri)
const MAX_GALLERY_R2_BYTES = 25 * 1024 * 1024; // 25 MB (poze galerie 4K/originale)
const MAX_D1_BYTES = 1_600_000; // ~1.6 MB safe limit for D1 BLOB rows

export function getMediaBucket(env) {
  return env.MEDIA || env.medias_run_media || null;
}

function extFor(kind, mime, filename = "") {
  const cleanName = filename.toLowerCase();
  if (kind === "gpx") return "gpx";
  if (kind === "pdf") return "pdf";
  if (mime === "image/webp" || cleanName.endsWith(".webp")) return "webp";
  if (mime === "image/png" || cleanName.endsWith(".png")) return "png";
  if (mime === "image/avif" || cleanName.endsWith(".avif")) return "avif";
  return "jpg";
}

export function validateUpload(file, kind) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw Object.assign(new Error("Lipsește fișierul de încărcat."), { status: 400 });
  }

  const mime = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();

  if (kind === "image") {
    if (!ALLOWED_IMAGES.has(mime)) {
      throw Object.assign(new Error("Format imagine neacceptat. Folosește WebP, JPG sau PNG."), { status: 400 });
    }
    return { contentType: mime, ext: extFor("image", mime, name) };
  }

  if (kind === "gpx") {
    const valid = name.endsWith(".gpx") || mime.includes("gpx") || mime.includes("xml");
    if (!valid) {
      throw Object.assign(new Error("Te rugăm să încarci un fișier .gpx valid."), { status: 400 });
    }
    return { contentType: "application/gpx+xml; charset=utf-8", ext: "gpx" };
  }

  if (kind === "pdf") {
    if (mime !== "application/pdf" && !name.endsWith(".pdf")) {
      throw Object.assign(new Error("Te rugăm să încarci un fișier .pdf valid."), { status: 400 });
    }
    return { contentType: "application/pdf", ext: "pdf" };
  }

  throw Object.assign(new Error("Tip de upload necunoscut."), { status: 400 });
}

function verifyMagicBytes(bytes, kind, contentType) {
  if (kind === "gpx") {
    const sample = new TextDecoder().decode(bytes.subarray(0, 2048));
    if (!sample.includes("<gpx")) {
      throw Object.assign(new Error("Fișierul nu pare a fi un GPX valid (lipsește tag-ul <gpx>)."), {
        status: 400,
      });
    }
    return;
  }

  if (kind === "pdf") {
    const isPdf =
      bytes.length >= 5 &&
      bytes[0] === 0x25 && // %
      bytes[1] === 0x50 && // P
      bytes[2] === 0x44 && // D
      bytes[3] === 0x46 && // F
      bytes[4] === 0x2d; // -
    if (!isPdf) {
      throw Object.assign(new Error("Fișierul nu pare a fi un PDF valid."), { status: 400 });
    }
    return;
  }

  if (kind === "image") {
    const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng =
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47;
    const isWebp =
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    const isAvif =
      bytes.length >= 12 &&
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70;

    const ok =
      (contentType === "image/jpeg" && isJpeg) ||
      (contentType === "image/png" && isPng) ||
      (contentType === "image/webp" && isWebp) ||
      (contentType === "image/avif" && isAvif);
    if (!ok) {
      throw Object.assign(new Error("Conținutul imaginii nu corespunde formatului declarat."), {
        status: 400,
      });
    }
  }
}

export async function saveMedia(
  env,
  { file, kind, folderOverride = "", requireR2 = false, maxR2Bytes = MAX_R2_BYTES },
) {
  const { contentType, ext } = validateUpload(file, kind);
  const buffer = await file.arrayBuffer();
  const size = buffer.byteLength;

  if (size === 0) {
    throw Object.assign(new Error("Fișierul este gol."), { status: 400 });
  }

  const bucket = getMediaBucket(env);
  const useR2 = Boolean(bucket);
  if (requireR2 && !useR2) {
    throw Object.assign(
      new Error("Galeria foto necesită Cloudflare R2 configurat (binding MEDIA)."),
      { status: 503 },
    );
  }
  const limit = useR2 ? maxR2Bytes : MAX_D1_BYTES;
  if (size > limit) {
    const mb = (limit / (1024 * 1024)).toFixed(1);
    throw Object.assign(
      new Error(`Fișierul depășește limita de ${mb} MB${useR2 ? "" : " (mod stocare D1)"}.`),
      { status: 413 },
    );
  }

  verifyMagicBytes(new Uint8Array(buffer), kind, contentType);

  const ym = new Date().toISOString().slice(0, 7).replace("-", "");
  const defaultFolder = kind === "gpx" ? "gpx" : kind === "pdf" ? "docs" : "images";
  const folder = folderOverride || `${defaultFolder}/${ym}`;
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;

  if (useR2) {
    await bucket.put(key, buffer, {
      httpMetadata: {
        contentType,
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    return { key, url: `/api/media/${key}`, storage: "r2", size, contentType };
  }

  await env.DB.prepare(
    `INSERT INTO media_blobs (key, content_type, data, size) VALUES (?1, ?2, ?3, ?4)`,
  )
    .bind(key, contentType, new Uint8Array(buffer), size)
    .run();

  return { key, url: `/api/media/${key}`, storage: "d1", size, contentType };
}

export async function saveGalleryImage(env, { file, folder }) {
  return saveMedia(env, {
    file,
    kind: "image",
    folderOverride: folder,
    requireR2: true,
    maxR2Bytes: MAX_GALLERY_R2_BYTES,
  });
}

export async function deleteMediaKeys(env, keys = []) {
  const clean = [...new Set(keys.filter((k) => typeof k === "string" && k.length > 0 && !k.includes("..")))];
  if (!clean.length) return;
  const bucket = getMediaBucket(env);
  if (bucket) {
    // R2 delete accepts up to 1000 keys per batch
    for (let i = 0; i < clean.length; i += 500) {
      await bucket.delete(clean.slice(i, i + 500)).catch(() => {});
    }
  }
  if (env.DB) {
    for (const k of clean) {
      await env.DB.prepare("DELETE FROM media_blobs WHERE key = ?1").bind(k).run().catch(() => {});
    }
  }
}

export async function getMediaResponse(env, key, { download = false } = {}) {
  // Basic traversal guard
  if (!key || key.includes("..") || key.startsWith("/")) {
    return new Response("Invalid key", { status: 400 });
  }

  const baseHeaders = {
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; sandbox",
  };
  if (download) {
    const rawName = key.split("/").pop() || "file";
    const filename = rawName.replace(/[^a-zA-Z0-9._-]/g, "_");
    baseHeaders["content-disposition"] = `attachment; filename="${filename}"`;
  }

  const bucket = getMediaBucket(env);
  if (bucket) {
    const obj = await bucket.get(key);
    if (obj) {
      return new Response(obj.body, {
        headers: {
          ...baseHeaders,
          "content-type": obj.httpMetadata?.contentType || "application/octet-stream",
        },
      });
    }
  }

  // Fallback / backward lookup in D1 media_blobs
  const row = await env.DB.prepare(
    `SELECT content_type, data FROM media_blobs WHERE key = ?1`,
  )
    .bind(key)
    .first();

  if (!row) {
    return new Response("Not found", { status: 404 });
  }

  const body = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data);
  return new Response(body, {
    headers: {
      ...baseHeaders,
      "content-type": row.content_type || "application/octet-stream",
    },
  });
}
