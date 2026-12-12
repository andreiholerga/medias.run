export const WATERMARK_POSITIONS = [
  { id: "top-left", label: "Stânga sus" },
  { id: "top-center", label: "Mijloc sus" },
  { id: "top-right", label: "Dreapta sus" },
  { id: "bottom-left", label: "Stânga jos" },
  { id: "bottom-center", label: "Mijloc jos" },
  { id: "bottom-right", label: "Dreapta jos" },
];

export const MAX_ORIGINAL_SIDE = 2560; // 2.5K QHD max dimension
export const ORIGINAL_JPEG_QUALITY = 0.88;
export const MAX_DISPLAY_SIDE = 1000; // WebP grid preview
export const DISPLAY_WEBP_QUALITY = 0.8;

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Nu am putut încărca imaginea: ${src}`));
    img.src = src;
  });
}

export async function loadLogoImages(logoList = []) {
  const loaded = [];
  for (const logo of logoList) {
    if (!logo?.image_url) continue;
    try {
      const img = await loadImageElement(logo.image_url);
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        loaded.push(img);
      }
    } catch {
      // Skip broken logo gracefully
    }
  }
  return loaded;
}

/**
 * Pure layout calculator for watermark logo strip placement in any of the 6 positions.
 * Exported for unit testing and shared by both real encoding and live Admin preview.
 */
export function computeWatermarkLayout({
  width,
  height,
  logos = [],
  position = "bottom-right",
  scale = 0.09,
}) {
  if (!logos.length || width <= 0 || height <= 0) return [];

  const shortSide = Math.min(width, height);
  const padding = Math.max(12, Math.round(shortSide * 0.028));
  const baseH = Math.max(18, Math.round(shortSide * scale));
  const baseGap = Math.max(8, Math.round(baseH * 0.35));

  const rawItems = logos.map((logo) => {
    const lw = logo.naturalWidth || logo.width || 100;
    const lh = logo.naturalHeight || logo.height || 100;
    const ratio = Math.min(3.5, Math.max(0.25, lw / Math.max(1, lh)));
    return {
      logo,
      w: Math.round(baseH * ratio),
      h: baseH,
    };
  });

  const rawStripW =
    rawItems.reduce((sum, item) => sum + item.w, 0) + baseGap * Math.max(0, rawItems.length - 1);
  const maxStripW = Math.max(40, width - padding * 2);
  const shrink = rawStripW > maxStripW ? maxStripW / rawStripW : 1;

  const gap = Math.round(baseGap * shrink);
  const items = rawItems.map((item) => ({
    logo: item.logo,
    w: Math.max(12, Math.round(item.w * shrink)),
    h: Math.max(12, Math.round(item.h * shrink)),
  }));

  const stripW = items.reduce((sum, item) => sum + item.w, 0) + gap * Math.max(0, items.length - 1);
  const stripH = items[0]?.h || baseH;

  let startX = padding;
  if (position.endsWith("center")) {
    startX = Math.round((width - stripW) / 2);
  } else if (position.endsWith("right")) {
    startX = Math.max(padding, width - padding - stripW);
  }

  const startY = position.startsWith("top")
    ? padding
    : Math.max(padding, height - padding - stripH);

  const placed = [];
  let cursorX = startX;
  for (const item of items) {
    placed.push({
      logo: item.logo,
      x: cursorX,
      y: startY,
      w: item.w,
      h: item.h,
    });
    cursorX += item.w + gap;
  }
  return placed;
}

export function drawLogosOnContext(ctx, width, height, logoImgs, { position, scale, opacity }) {
  const placed = computeWatermarkLayout({
    width,
    height,
    logos: logoImgs,
    position,
    scale,
  });
  if (!placed.length) return;

  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0.2, Number(opacity) || 0.92));
  const shadowSize = Math.max(3, Math.round((placed[0]?.h || 24) * 0.1));
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = shadowSize;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = Math.max(1, Math.round(shadowSize * 0.25));

  for (const p of placed) {
    ctx.drawImage(p.logo, p.x, p.y, p.w, p.h);
  }
  ctx.restore();
}

async function decodePhoto(file) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement
    }
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Processes a single gallery photo in the browser:
 * 1. Resizes to max 4K (3840px longest side, never upscaled) + composites selected logos → JPEG 92%
 * 2. Generates fast WebP display variant (max 1000px, quality 80%) from the same watermarked canvas
 */
export async function processGalleryPhoto(
  file,
  { logoImgs = [], position = "bottom-right", scale = 0.09, opacity = 0.92 } = {},
) {
  const decoded = await decodePhoto(file);
  const origCanvas = document.createElement("canvas");
  const webpCanvas = document.createElement("canvas");

  try {
    const maxDim = Math.max(decoded.width, decoded.height);
    const origScale = maxDim > MAX_ORIGINAL_SIDE ? MAX_ORIGINAL_SIDE / maxDim : 1;
    const outW = Math.max(1, Math.round(decoded.width * origScale));
    const outH = Math.max(1, Math.round(decoded.height * origScale));

    origCanvas.width = outW;
    origCanvas.height = outH;
    const origCtx = origCanvas.getContext("2d");
    if (!origCtx) throw new Error("Browserul nu poate inițializa Canvas 2D.");

    origCtx.imageSmoothingEnabled = true;
    origCtx.imageSmoothingQuality = "high";
    origCtx.drawImage(decoded.source, 0, 0, outW, outH);

    if (logoImgs.length > 0) {
      drawLogosOnContext(origCtx, outW, outH, logoImgs, { position, scale, opacity });
    }

    // Export 4K JPEG 92% (used for carousel HD & downloads)
    const jpegBlob = await canvasToBlob(origCanvas, "image/jpeg", ORIGINAL_JPEG_QUALITY);
    if (!jpegBlob) throw new Error("Nu am putut genera varianta JPEG 4K.");

    // Downscale watermarked canvas to WebP display variant (max 1000px)
    const dispScale = Math.max(outW, outH) > MAX_DISPLAY_SIDE ? MAX_DISPLAY_SIDE / Math.max(outW, outH) : 1;
    const dispW = Math.max(1, Math.round(outW * dispScale));
    const dispH = Math.max(1, Math.round(outH * dispScale));

    webpCanvas.width = dispW;
    webpCanvas.height = dispH;
    const webpCtx = webpCanvas.getContext("2d");
    if (!webpCtx) throw new Error("Browserul nu poate inițializa Canvas 2D pentru WebP.");
    webpCtx.imageSmoothingEnabled = true;
    webpCtx.imageSmoothingQuality = "high";
    webpCtx.drawImage(origCanvas, 0, 0, dispW, dispH);

    let webpBlob = await canvasToBlob(webpCanvas, "image/webp", DISPLAY_WEBP_QUALITY);
    let webpExt = "webp";
    let webpMime = "image/webp";
    if (!webpBlob || webpBlob.type !== "image/webp") {
      webpBlob = await canvasToBlob(webpCanvas, "image/jpeg", DISPLAY_WEBP_QUALITY);
      webpExt = "jpg";
      webpMime = "image/jpeg";
    }
    if (!webpBlob) throw new Error("Nu am putut genera varianta WebP.");

    const baseName = String(file.name || "foto").replace(/\.[^.]+$/, "").trim() || "foto";
    const originalFile = new File([jpegBlob], `${baseName}.jpg`, { type: "image/jpeg" });
    const webpFile = new File([webpBlob], `${baseName}.${webpExt}`, { type: webpMime });

    return {
      originalFile,
      webpFile,
      filename: `${baseName}.jpg`,
      width: outW,
      height: outH,
    };
  } finally {
    decoded.cleanup();
    // Release backing store memory immediately so large bulk queues (200+ photos) stay lean
    origCanvas.width = 0;
    origCanvas.height = 0;
    webpCanvas.width = 0;
    webpCanvas.height = 0;
  }
}

export async function measureImageFile(file) {
  const decoded = await decodePhoto(file);
  try {
    return { width: decoded.width, height: decoded.height };
  } finally {
    decoded.cleanup();
  }
}

/**
 * Watermarks a single photo completely in the browser (no upload, no DB writes)
 * and returns `{ blob, filename, width, height, size }` ready for direct download or ZIP export.
 */
export async function renderWatermarkedPhoto(
  file,
  {
    logoImgs = [],
    position = "bottom-right",
    scale = 0.09,
    opacity = 0.92,
    maxSide = 0, // 0 = keep original resolution
    format = "image/jpeg",
    quality = 0.92,
  } = {},
) {
  const decoded = await decodePhoto(file);
  const canvas = document.createElement("canvas");

  try {
    const maxDim = Math.max(decoded.width, decoded.height);
    const ratio = maxSide > 0 && maxDim > maxSide ? maxSide / maxDim : 1;
    const outW = Math.max(1, Math.round(decoded.width * ratio));
    const outH = Math.max(1, Math.round(decoded.height * ratio));

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Browserul nu poate inițializa Canvas 2D.");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(decoded.source, 0, 0, outW, outH);

    if (logoImgs.length > 0) {
      drawLogosOnContext(ctx, outW, outH, logoImgs, { position, scale, opacity });
    }

    let outMime = format;
    let blob = await canvasToBlob(canvas, outMime, outMime === "image/png" ? undefined : quality);
    if (!blob || (outMime === "image/webp" && blob.type !== "image/webp")) {
      outMime = "image/jpeg";
      blob = await canvasToBlob(canvas, outMime, quality);
    }
    if (!blob) throw new Error("Nu am putut exporta imaginea procesată.");

    const ext = outMime === "image/png" ? "png" : outMime === "image/webp" ? "webp" : "jpg";
    const baseName = String(file.name || "foto").replace(/\.[^.]+$/, "").trim() || "foto";
    const filename = `${baseName}_wm.${ext}`;

    return {
      blob,
      filename,
      width: outW,
      height: outH,
      size: blob.size,
    };
  } finally {
    decoded.cleanup();
    canvas.width = 0;
    canvas.height = 0;
  }
}
