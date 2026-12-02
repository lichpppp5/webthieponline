/** Thu nhỏ ảnh trên trình duyệt trước khi tải lên (cạnh dài tối đa `max` px, JPEG). Giữ cho các chỗ cũ. */
export function resizeImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  return prepareImage(file, { max, quality }).then((r) => r.blob);
}

const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));

async function decode(file: File, max: number): Promise<{ src: CanvasImageSource; w: number; h: number; close: () => void }> {
  // createImageBitmap giải mã ngoài luồng giao diện và nhanh hơn nhiều với ảnh 12–48 MP từ điện thoại.
  if (typeof createImageBitmap === "function") {
    try {
      const probe = await createImageBitmap(file);
      const s = Math.min(1, max / Math.max(probe.width, probe.height));
      if (s >= 1) return { src: probe, w: probe.width, h: probe.height, close: () => probe.close() };
      const w = Math.round(probe.width * s), h = Math.round(probe.height * s);
      probe.close();
      const bmp = await createImageBitmap(file, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
      return { src: bmp, w, h, close: () => bmp.close() };
    } catch { /* trình duyệt cũ: dùng thẻ <img> bên dưới */ }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error("File không phải ảnh hợp lệ")); img.src = url; });
  URL.revokeObjectURL(url);
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  return { src: img, w: Math.round(img.naturalWidth * s), h: Math.round(img.naturalHeight * s), close: () => {} };
}

/**
 * Chuẩn bị ảnh để tải lên: thu nhỏ về cạnh dài `max`, nén WebP (nhẹ hơn JPEG ~30%) nếu trình duyệt hỗ trợ, không thì JPEG.
 * Ảnh đã đủ nhỏ (≤ max px và ≤ 350 KB, JPEG/WebP) thì giữ nguyên, không nén lại.
 */
export async function prepareImage(file: File, { max = 1600, quality = 0.8 }: { max?: number; quality?: number } = {}): Promise<{ blob: Blob; ext: string }> {
  const d = await decode(file, max);
  try {
    const small = file.size <= 350_000 && /^image\/(jpeg|webp)$/.test(file.type);
    if (small && d.w * d.h >= 1 && Math.max(d.w, d.h) <= max && d.src instanceof ImageBitmap && d.src.width === d.w) {
      return { blob: file, ext: file.type === "image/webp" ? "webp" : "jpg" };
    }
    const c = document.createElement("canvas");
    c.width = d.w; c.height = d.h;
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(d.src, 0, 0, d.w, d.h);
    const webp = await toBlob(c, "image/webp", quality);
    if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp" };
    const jpg = await toBlob(c, "image/jpeg", Math.min(0.85, quality + 0.02));
    if (!jpg) throw new Error("Không xử lý được ảnh");
    return { blob: jpg, ext: "jpg" };
  } finally { d.close(); }
}

/** Chạy việc cho nhiều file cùng lúc (mặc định 3 file song song), giữ đúng thứ tự kết quả. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<(R | Error)[]> {
  const out: (R | Error)[] = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const i = next++;
      try { out[i] = await fn(items[i], i); } catch (e) { out[i] = e as Error; }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return out;
}
