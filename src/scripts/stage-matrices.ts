import { Object3D, SkinnedMesh, type Group, type Scene } from 'three';

/** The room's placement is fixed. Only the listed branches can move after landing. */
export function settleRoom(root: Group, moving: Set<Object3D>, animated: Set<Object3D>) {
  root.updateWorldMatrix(true, true);
  root.updateMatrixWorld(true); // retain SkinnedMesh's bind-matrix update too
  root.traverse(object => {
    if (!(object instanceof SkinnedMesh)) return;
    let rig: Object3D = object;
    while (rig.parent && rig.parent !== root) rig = rig.parent;
    animated.add(rig);
  });
  const branches: Object3D[] = [];
  const visit = (object: Object3D, movingParent: boolean, animatedParent: boolean) => {
    const rig = animatedParent || animated.has(object);
    const moves = rig || moving.has(object);
    if (!moves) object.matrixAutoUpdate = false;
    if (moves && !movingParent) branches.push(object);
    for (const child of object.children) visit(child, movingParent || moves, rig);
  };
  visit(root, false, false);
  // updateWorldMatrix remains available for collision/pickup preparation, even
  // while hidden. Normal renders need only the moving branches of a visible room.
  root.updateMatrixWorld = () => {
    if (!root.visible) return;
    for (const branch of branches) branch.updateMatrixWorld();
  };
}

/** N8AO's transparency passes visit hidden rooms four times. Keep every node of
 * visible rooms (including temporarily hidden meshes), so both passes restore
 * exactly the same visibility. Only whole hidden room subtrees are omitted. */
export function withoutHiddenRooms<T>(scene: Scene, rooms: readonly Group[], draw: () => T): T {
  const traverse = scene.traverse;
  const hidden = new Set(rooms.filter(room => !room.visible));
  scene.traverse = callback => {
    callback(scene);
    for (const child of scene.children) {
      if (hidden.has(child as Group)) callback(child);
      else child.traverse(callback);
    }
  };
  try { return draw(); } finally { scene.traverse = traverse; }
}
