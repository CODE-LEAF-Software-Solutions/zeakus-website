/* Client-side image optimisation for admin uploads.
   Resizes large photos and converts JPG/PNG/WebP to WebP before upload so the
   website loads faster. GIF / SVG / other formats are left untouched. */

const OPTIMIZABLE = /^image\/(jpeg|png|webp)$/i;
export const MAX_IMAGE_DIMENSION = 1600;
const QUALITY = 0.85;

async function loadBitmap(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* fall through to <img> loader */
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

function toWebpBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
}

export async function optimizeImageFile(file, maxDim = MAX_IMAGE_DIMENSION) {
  try {
    if (!file || !OPTIMIZABLE.test(file.type || "")) return file;

    const bmp = await loadBitmap(file);
    const w = bmp.width || bmp.naturalWidth;
    const h = bmp.height || bmp.naturalHeight;
    if (!w || !h) return file;

    const scale = Math.min(1, maxDim / Math.max(w, h));
    const resized = scale < 1;
    const tw = Math.round(w * scale);
    const th = Math.round(h * scale);

    const canvas = document.createElement("canvas");
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, tw, th);
    if (typeof bmp.close === "function") bmp.close();

    const blob = await toWebpBlob(canvas);
    if (!blob) return file;

    // Keep the original when re-encoding would not make it any smaller.
    if (!resized && blob.size >= file.size) return file;

    const base = (file.name || "photo").replace(/\.[^.]+$/, "");
    return new File([blob], `${base}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}
