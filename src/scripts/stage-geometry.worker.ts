// The authored geometry is CPU work; keep it off the page's animation/input thread.
import { BUILT } from '../lib/stage/built.ts';
import { DROP_PROP, CONTEXT_PROP, pieceIsLive } from '../lib/stage/bake.ts';
import { BufferAttribute, BufferGeometry, type TypedArray } from 'three';
import { MeshBVH } from 'three-mesh-bvh';

self.onmessage = ({ data }: MessageEvent<{ key: string; name: string; baked: boolean; live: string; position?: TypedArray; normalized?: boolean; index?: Uint16Array | Uint32Array; groups?: BufferGeometry['groups']; drawRange?: BufferGeometry['drawRange'] }>) => {
  try {
    if (data.position) {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(data.position, 3, data.normalized));
      if (data.index) geometry.setIndex(new BufferAttribute(data.index, 1));
      geometry.groups = data.groups ?? [];
      if (data.drawRange) geometry.drawRange = data.drawRange;
      const tree = MeshBVH.serialize(new MeshBVH(geometry), { cloneBuffers: false });
      self.postMessage({ key: data.key, tree }, { transfer: [...tree.roots, ...(tree.index ? [tree.index.buffer as ArrayBuffer] : [])] });
      return;
    }
    const parts = BUILT[data.name]().filter((piece) => !data.baked || DROP_PROP.has(data.name) || CONTEXT_PROP.has(data.name)
      || pieceIsLive('mat' in piece.surface ? `mat:${piece.surface.mat}` : `paint:${piece.surface.paint}`, data.live));
    const buffers = new Set<ArrayBuffer>();
    for (const p of parts) for (const a of [p.pos, p.nor, p.uv, p.col, p.aux]) if (a) buffers.add(a.buffer as ArrayBuffer);
    self.postMessage({ key: data.key, parts }, { transfer: [...buffers] });
  } catch (error) {
    self.postMessage({ key: data.key, error: String(error) });
  }
};
