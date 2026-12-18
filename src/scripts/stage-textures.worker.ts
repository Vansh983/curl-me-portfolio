/** Keep colour profiles, animation and other metadata on the HTML image path.
 * Transparent pixels must skip the canvas to avoid rounding their colours. */
const webpKind = (bytes: ArrayBuffer): 'opaque' | 'alpha' | false => {
  const b = new DataView(bytes);
  const tag = (at: number) => String.fromCharCode(...new Uint8Array(bytes, at, 4));
  if (b.byteLength < 20 || tag(0) !== 'RIFF' || tag(8) !== 'WEBP') return false;
  let image = false, alpha = false;
  for (let at = 12; at + 8 <= b.byteLength;) {
    const kind = tag(at), size = b.getUint32(at + 4, true), data = at + 8;
    if (data + size > b.byteLength) return false;
    if (!['VP8 ', 'VP8L', 'VP8X', 'ALPH'].includes(kind)) return false;
    if (kind === 'VP8X' && (size < 10 || (b.getUint8(data) & 0x22))) return false;
    if (kind === 'VP8L' && size < 5) return false;
    if (kind === 'ALPH' || (kind === 'VP8X' && (b.getUint8(data) & 0x10)) ||
        (kind === 'VP8L' && (b.getUint32(data + 1, true) & 0x10000000))) alpha = true;
    if (kind === 'VP8 ' || kind === 'VP8L') image = true;
    at = data + size + (size % 2);
  }
  return image && (alpha ? 'alpha' : 'opaque');
};

self.onmessage = async ({ data }: MessageEvent<{ id: number; bytes: ArrayBuffer; flipY: boolean; prepareUpload: boolean }>) => {
  try {
    const kind = webpKind(data.bytes);
    if (kind && typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(new Blob([data.bytes], { type: 'image/webp' }), {
        imageOrientation: data.flipY ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
      });
      // A decoded bitmap can still require a synchronous CPU conversion during
      // texSubImage2D. Stage large opaque images on a GPU canvas in this worker.
      const { width, height } = bitmap;
      if (kind === 'opaque' && data.prepareUpload && width * height >= 1024 * 1024 && typeof OffscreenCanvas !== 'undefined') {
        try {
          const surface = new OffscreenCanvas(width, height);
          const ctx = surface.getContext('2d', { alpha: false });
          if (ctx) {
            ctx.drawImage(bitmap, 0, 0);
            const upload = surface.transferToImageBitmap();
            self.postMessage({ id: data.id, bitmap, upload }, { transfer: [bitmap, upload] });
            return;
          }
        } catch { /* Direct bitmap upload still works without an accelerated canvas. */ }
      }
      self.postMessage({ id: data.id, bitmap }, { transfer: [bitmap] });
      return;
    }
  } catch { /* Keep the original image path if the platform cannot decode a bitmap. */ }
  self.postMessage({ id: data.id, bytes: data.bytes }, { transfer: [data.bytes] });
};
