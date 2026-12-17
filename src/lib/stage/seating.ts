import { Mesh, type Material, type Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { parseBakedName } from './bake.ts';

// Blender splits the auditorium and plane into hundreds of primitives. Their
// fixed seats and tiers use one coordinate system and one lightmap per room.
// Join only matching siblings before the runtime clones their materials.
const fixed = new Set(['aircraftSeat', 'auditoriumSeat', 'lectureTiers', 'auditoriumInterior']);

export function batchSeating(room: Object3D) {
  const parts = new Map<Material, Mesh[]>();
  room.traverse(o => {
    if (!(o instanceof Mesh) || Array.isArray(o.material) || o.material.transparent) return;
    const info = parseBakedName(o.material.name);
    if (!info || info.kind !== 'b' || info.live || !fixed.has(info.prop)) return;
    if (o.matrixAutoUpdate) o.updateMatrix();
    const batch = parts.get(o.material);
    if (batch) batch.push(o);
    else parts.set(o.material, [o]);
  });
  for (const batch of parts.values()) {
    const first = batch[0];
    if (batch.length < 2 || !batch.every(o => o.parent === first.parent && o.matrix.equals(first.matrix))) continue;
    const joined = mergeGeometries(batch.map(o => o.geometry));
    if (!joined) continue;
    first.geometry = joined;
    for (let i = 1; i < batch.length; i++) batch[i].removeFromParent();
  }
}
