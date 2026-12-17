// Requests and caches stage geometry from the worker.
import type { Built } from '../lib/stage/built.ts';
import { Box3, BufferAttribute, type BufferGeometry, type InterleavedBufferAttribute } from 'three';
import { MeshBVH, type SerializedBVH } from 'three-mesh-bvh';

/** One build per prop variant, shared by every placement. No detached copies or main-thread city generation. */
export function createGeometrySource() {
  const worker = new Worker(new URL('./stage-geometry.worker.ts', import.meta.url), { type: 'module' });
  const cache = new Map<string, Promise<Built[]>>();
  const pending = new Map<string, { resolve: (parts: Built[]) => void; reject: (error: Error) => void }>();
  const trees = new Map<string, { resolve: (tree: SerializedBVH) => void; reject: (error: Error) => void }>();
  let treeId = 0;
  let stopped = false;
  const dispose = () => {
    stopped = true;
    worker.terminate();
    for (const request of pending.values()) request.reject(new Error('Scene preparation stopped'));
    for (const request of trees.values()) request.reject(new Error('Scene preparation stopped'));
    trees.clear();
    pending.clear();
    cache.clear();
  };
  worker.onmessage = ({ data }: MessageEvent<{ key: string; parts: Built[]; tree?: SerializedBVH; error?: string }>) => {
    const tree = trees.get(data.key);
    if (tree) {
      trees.delete(data.key);
      if (data.error) tree.reject(new Error(data.error));
      else tree.resolve(data.tree!);
      return;
    }
    const request = pending.get(data.key);
    if (!request) return;
    pending.delete(data.key);
    if (data.error) request.reject(new Error(data.error));
    else request.resolve(data.parts);
  };
  worker.onerror = () => dispose();
  return {
    async boundsTree(geometry: BufferGeometry): Promise<MeshBVH> {
      if (stopped) throw new Error('Scene preparation stopped');
      // Copy raw quantized values, including normalized/interleaved attributes. Never
      // detach a live geometry or round its positions through a Float32 conversion.
      const source = geometry.getAttribute('position');
      let position: BufferAttribute;
      if ((source as InterleavedBufferAttribute).isInterleavedBufferAttribute) {
        const interleaved = source as InterleavedBufferAttribute;
        const array = interleaved.array.slice(0, source.count * source.itemSize);
        for (let i = 0; i < source.count; i++) for (let j = 0; j < source.itemSize; j++) array[i * source.itemSize + j] = interleaved.array[i * interleaved.data.stride + interleaved.offset + j];
        position = new BufferAttribute(array, source.itemSize, source.normalized);
      } else position = (source as BufferAttribute).clone();
      const index = geometry.index?.array.slice() ?? null, key = `bvh:${treeId++}`;
      const tree = await new Promise<SerializedBVH>((resolve, reject) => {
        trees.set(key, { resolve, reject });
        worker.postMessage({ key, position: position.array, normalized: position.normalized, index, groups: geometry.groups, drawRange: geometry.drawRange },
          [position.array.buffer, ...(index ? [index.buffer] : [])]);
      });
      const bvh = MeshBVH.deserialize(tree, geometry);
      geometry.boundingBox ??= bvh.getBoundingBox(new Box3());
      return bvh;
    },
    load(name: string, baked = false, live = ''): Promise<Built[]> {
      if (stopped) return Promise.reject(new Error('Scene preparation stopped'));
      const key = `${name}:${baked}:${live}`;
      let result = cache.get(key);
      if (!result) {
        result = new Promise((resolve, reject) => {
          pending.set(key, { resolve, reject });
          worker.postMessage({ key, name, baked, live });
        });
        cache.set(key, result);
      }
      return result;
    },
    dispose,
  };
}
