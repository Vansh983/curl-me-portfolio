import { Group, InstancedMesh, Mesh, type Material, type Object3D } from 'three';
import type { GLTFLoader, GLTFParser } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Fill the loader's own node cache in slices, retaining its materials, meshopt,
 * extension handling and hierarchy. GLTFLoader otherwise constructs a whole
 * static room in one promise cascade. JSON.parse itself remains indivisible. */
export function budgetGltf(loader: GLTFLoader, breathe: () => Promise<void>) {
  loader.register(parser => ({
    name: 'stage_preparation_budget',
    async beforeRoot() {
      // Rigs keep the loader's skeleton dependency order. The streamed rooms and
      // Orca are static; no animation or skin path is changed here.
      if (parser.json.skins?.length || parser.json.animations?.length) return;
      // Three r185 uses this cache both in loadNode and loadSkin. Filling it does
      // not replace the loader's node attachment, transforms or scene assembly.
      const shallow = parser as GLTFParser & { _loadNodeShallow(index: number): Promise<Object3D> };
      const visited = new Set<number>();
      const prepare = async (index: number): Promise<void> => {
        if (visited.has(index)) return;
        visited.add(index);
        await breathe();
        await shallow._loadNodeShallow(index);
        await breathe();
        for (const child of parser.json.nodes[index].children ?? []) await prepare(child);
      };
      // Preserve the scene's original depth-first node/name order. Network and
      // meshopt work can still overlap; only main-thread node assembly is sliced.
      await Promise.all([parser.getDependencies('bufferView'), parser.getDependencies('texture')]);
      // Baked rooms often have one node with hundreds of primitives. Slicing
      // only by node would still create every material/geometry in one task.
      for (let i = 0; i < (parser.json.materials?.length ?? 0); i++) {
        await breathe();
        await parser.getDependency('material', i);
      }
      for (const mesh of parser.json.meshes ?? []) for (const primitive of mesh.primitives) {
        await breathe();
        await parser.loadGeometries([primitive]);
      }
      for (const scene of parser.json.scenes ?? []) for (const index of scene.nodes ?? []) await prepare(index);
    },
  }));
}

/** The same recursive clone as Object3D.clone, with a checkpoint per node. */
export async function cloneStaticModel(source: Object3D, breathe: () => Promise<void>): Promise<Object3D> {
  await breathe();
  const result = source.clone(false);
  for (const child of source.children) result.add(await cloneStaticModel(child, breathe));
  return result;
}

/** Digital Orca has 962 placements of the same cube, in four materials.
 * Keep the exact transforms, including the nested scales in the GLB. */
export function instanceOrca(source: Object3D): Group | undefined {
  source.updateMatrixWorld(true);
  const batches = new Map<Material, Mesh[]>();
  let supported = true;
  source.traverse(o => {
    if (!(o instanceof Mesh)) return;
    const m = o.material;
    if (Array.isArray(m) || m.transparent || o.matrixWorld.determinant() < 0) { supported = false; return; }
    const batch = batches.get(m);
    if (!batch) batches.set(m, [o]);
    else if (batch[0].geometry === o.geometry) batch.push(o);
    else supported = false;
  });
  if (!supported || !batches.size) return;
  const model = new Group();
  for (const [material, blocks] of batches) {
    const first = blocks[0], cubes = new InstancedMesh(first.geometry, material, blocks.length);
    cubes.name = first.name;
    cubes.castShadow = first.castShadow;
    cubes.receiveShadow = first.receiveShadow;
    blocks.forEach((block, i) => cubes.setMatrixAt(i, block.matrixWorld));
    model.add(cubes);
  }
  return model;
}
