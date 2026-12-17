import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial } from 'three';
import { instanceOrca } from '../../src/scripts/stage-gltf.ts';
import { copyStageMaterial } from '../../src/scripts/stage-programs.ts';

test('a pickup highlight keeps the prepared shader and an independent emissive colour', () => {
  const material = new MeshStandardMaterial();
  material.onBeforeCompile = shader => { shader.fragmentShader += '\n'; };
  material.customProgramCacheKey = () => 'baked';
  const copy = copyStageMaterial(material);
  copy.emissive.set('#FFFFFF');
  assert.equal(copy.onBeforeCompile, material.onBeforeCompile);
  assert.equal(copy.customProgramCacheKey(), 'baked');
  assert.equal(material.emissive.getHex(), 0);
});

test('the sculpture retains its nested block transforms, materials and shadows', () => {
  const source = new Group(), nested = new Group();
  nested.position.set(7, 5, -2);
  nested.scale.setScalar(0.5);
  source.add(nested);
  const geometry = new BoxGeometry(), black = new MeshStandardMaterial(), white = new MeshStandardMaterial();
  const blocks = [black, black, white].map((material, i) => {
    const block = new Mesh(geometry, material);
    block.position.set(i * 2, 0, i);
    block.castShadow = block.receiveShadow = true;
    nested.add(block);
    return block;
  });
  const model = instanceOrca(source)!;
  assert.equal(model.children.length, 2);
  const matrix = new Matrix4();
  for (const batch of model.children) {
    assert.ok(batch instanceof InstancedMesh);
    assert.equal(batch.geometry, geometry);
    assert.ok(batch.castShadow && batch.receiveShadow);
    const originals = blocks.filter(o => o.material === batch.material);
    assert.equal(batch.count, originals.length);
    originals.forEach((block, i) => {
      batch.getMatrixAt(i, matrix);
      assert.ok(matrix.equals(block.matrixWorld));
    });
  }
  blocks[0].scale.x = -1;
  assert.equal(instanceOrca(source), undefined);
});
