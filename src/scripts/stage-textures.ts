import { LoadingManager, Texture } from 'three';

/** Eager decode with the same source pixels. Canvas/video and GLTF's existing
 * ImageBitmap loader stay on their own paths. No resampling or re-encoding. */
export function stageTextures(manager: LoadingManager) {
  type ImageTexture = Texture<HTMLImageElement | HTMLCanvasElement | ImageBitmap>;
  let next = 0, worker: Worker | undefined, stopped = false;
  type Decoded = { bitmap: ImageBitmap; upload?: ImageBitmap } | { bytes: ArrayBuffer };
  const pending = new Map<number, { resolve(value: Decoded): void; reject(reason: Error): void }>();
  const bitmaps = new Set<ImageBitmap>();
  const decode = (bytes: ArrayBuffer, flipY: boolean, prepareUpload: boolean): Promise<Decoded> => {
    try {
      worker ??= new Worker(new URL('./stage-textures.worker.ts', import.meta.url), { type: 'module' });
    } catch { return Promise.resolve({ bytes }); }
    worker.onmessage = ({ data }: MessageEvent<Decoded & { id: number }>) => {
      const job = pending.get(data.id);
      if (!job) {
        if ('bitmap' in data) { data.bitmap.close(); data.upload?.close(); }
        return;
      }
      pending.delete(data.id);
      job.resolve(data);
    };
    worker.onerror = () => {
      for (const job of pending.values()) job.reject(new Error('Texture worker failed'));
      pending.clear(); worker?.terminate(); worker = undefined;
    };
    return new Promise((resolve, reject) => {
      const id = next++;
      pending.set(id, { resolve, reject });
      worker!.postMessage({ id, bytes, flipY, prepareUpload }, [bytes]);
    });
  };
  const image = async (src: string): Promise<HTMLImageElement> => {
    const element = new Image();
    element.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      element.onload = () => resolve(); element.onerror = reject; element.src = src;
    });
    await element.decode().catch(() => {}); // retain HTMLImage's alpha/profile handling, but decode before use
    return element;
  };
  const load = (url: string, onLoad: (texture: ImageTexture) => void, _progress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void, flipY = true, prepareUpload = false): ImageTexture => {
    const texture: ImageTexture = new Texture();
    texture.flipY = flipY;
    const resolved = manager.resolveURL(url);
    manager.itemStart(resolved);
    void (async () => {
      try {
        const response = await fetch(resolved, { signal: manager.abortController.signal });
        if (!response.ok) throw new Error(`Texture request failed: ${response.status}`);
        let decoded: Decoded;
        try { decoded = await decode(await response.arrayBuffer(), flipY, prepareUpload); }
        catch { decoded = { bytes: await (await fetch(resolved, { signal: manager.abortController.signal })).arrayBuffer() }; }
        if (stopped) {
          if ('bitmap' in decoded) { decoded.bitmap.close(); decoded.upload?.close(); }
          throw new Error('Scene preparation stopped');
        }
        if ('bytes' in decoded) {
          const blob = URL.createObjectURL(new Blob([decoded.bytes], { type: response.headers.get('content-type') ?? 'image/webp' }));
          try { texture.image = await image(blob); } finally { URL.revokeObjectURL(blob); }
        } else {
          const { bitmap: original, upload } = decoded;
          bitmaps.add(original);
          if (upload) bitmaps.add(upload);
          texture.image = upload ?? original;
          // Free the extra GPU bitmap after upload. Keep the original pixels for
          // context restoration and respect the smaller lightmap on mobile.
          if (upload) texture.onUpdate = () => {
            if (texture.image === upload) texture.image = original;
            bitmaps.delete(upload);
            upload.close();
            texture.onUpdate = null;
          };
        }
        if (stopped) throw new Error('Scene preparation stopped');
        texture.needsUpdate = true; onLoad(texture);
      } catch (error) { onError?.(error); manager.itemError(resolved); }
      finally { manager.itemEnd(resolved); }
    })();
    return texture;
  };
  return {
    load,
    // Only these textures are uploaded directly. Scans use clones that share
    // the source and do not inherit the original texture's onUpdate callback.
    loadAsync: (url: string, flipY = true) => new Promise<ImageTexture>((resolve, reject) => { load(url, resolve, undefined, reject, flipY, true); }),
    dispose() {
      stopped = true;
      for (const job of pending.values()) job.reject(new Error('Scene preparation stopped'));
      pending.clear(); worker?.terminate();
      for (const bitmap of bitmaps) bitmap.close();
      bitmaps.clear();
    },
  };
}
