import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { batchSeating } from '../../src/lib/stage/seating.ts';

function triangle(x: number) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([x, 0, 0, x + 1, 0, 0, x, 1, 0]), 3));
  g.setAttribute('uv1', new BufferAttribute(new Uint16Array([x, 0, x + 1, 0, x, 1]), 2, true));
  return g.setIndex([0, 1, 2]);
}

test('fixed seats keep their triangles and normalized lightmap coordinates when joined', () => {
  const room = new Group(), m = new MeshStandardMaterial();
  m.name = 'b|auditoriumSeat|mat:seatLeather|';
  const first = new Mesh(triangle(0), m), second = new Mesh(triangle(3), m);
  const other = new Mesh(triangle(6), m.clone());
  room.add(first, second, other);
  batchSeating(room);
  assert.deepEqual(room.children, [first, other]);
  assert.deepEqual([...first.geometry.index!.array], [0, 1, 2, 3, 4, 5]);
  const uv = first.geometry.getAttribute('uv1');
  assert.equal(uv.normalized, true);
  assert.deepEqual([...uv.array], [0, 0, 1, 0, 0, 1, 3, 0, 4, 0, 3, 1]);
});

test('moved seats, live objects and other props stay separate', () => {
  for (const name of ['b|aircraftSeat|mat:cabinSeat|', 'b|aircraftSeat|mat:cabinSeat|flight', 'b|lectern|mat:deskTop|']) {
    const room = new Group(), m = new MeshStandardMaterial();
    m.name = name;
    const first = new Mesh(triangle(0), m), second = new Mesh(triangle(3), m);
    if (name.endsWith('cabinSeat|')) second.position.x = 1;
    room.add(first, second);
    batchSeating(room);
    assert.deepEqual(room.children, [first, second]);
  }
});
