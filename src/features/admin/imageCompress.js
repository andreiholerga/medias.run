function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

// Redimensionează și comprimă imaginile încărcate din Admin (WebP cu fallback automat la JPEG pt. Safari/iOS)
export async function compressImageFile(file, { maxWidth = 1400, quality = 0.82 } = {}) {
  if (!file || !file.type.startsWith("image/")) return file;
  if (file.type === "image/webp" && file.size < 250_000) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = async () => {
      URL.revokeObjectURL(url);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, w, h);

      const baseName = file.name.replace(/\.[^.]+$/, "");

      // 1. Încearcă WebP (Safari/iOS mai vechi întorc uneori PNG când nu suportă WebP)
      const webpBlob = await canvasToBlob(canvas, "image/webp", quality);
      if (webpBlob && webpBlob.type === "image/webp" && webpBlob.size < file.size) {
        return resolve(new File([webpBlob], `${baseName}.webp`, { type: "image/webp" }));
      }

      // 2. Fallback JPEG comprimat (elimină pozele raw de 3-5 MB urcate de pe iOS)
      const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      if (jpegBlob && jpegBlob.size < file.size) {
        return resolve(new File([jpegBlob], `${baseName}.jpg`, { type: "image/jpeg" }));
      }

      resolve(file);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

export function slugifyClient(input = "") {
  return String(input)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
