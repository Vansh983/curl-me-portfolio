import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three';
import { SETS, TOUR_SHIFT, type V3 } from '../../src/lib/stage/sets.ts';
import { toWorld } from '../../src/lib/stage/world.ts';
import { stageViews } from '../../src/scripts/stage-views.ts';

function fixture() {
  const camera = new PerspectiveCamera(55, 1.6, 0.05, 2600);
  const cities = SETS.map(() => [new Mesh(undefined, new MeshBasicMaterial())]);
  const edge = new Group();
  const doors = [6, 7, 10, 11].map(i => ({ sides: [i, i + 1] as [number, number], open: 0 }));
  const draw = stageViews(cities, doors, camera, edge);
  const view = (set: number, eye: V3, target: V3) => {
    camera.position.set(...toWorld(set, eye));
    camera.lookAt(...toWorld(set, target));
    return draw(set);
  };
  return { cities, edge, doors, view };
}

test('the full harbour follows the first opening and remains visible from across the hall', () => {
  const { cities, edge, doors, view } = fixture();
  const hall = () => view(6, [3.4, 1.9, -15.8], [-7.4, 1.5, -15.7]);
  hall();
  assert.equal(cities[7][0].visible, false);
  doors[0].open = 0.0001;
  hall();
  assert.equal(cities[7][0].visible, true);
  assert.equal(edge.visible, true);
  view(6, [3.4, 1.9, -15.8], [10, 2, -15.8]);
  assert.equal(cities[7][0].visible, false);
  assert.equal(edge.visible, false);
  hall();
  assert.equal(cities[7][0].visible, true);
});

test('Sydney and Vancouver occupy opposite sides of the same window mask', () => {
  const { cities, doors, view } = fixture();
  doors[1].open = 1;
  const sky = view(7, [-3, 1.6, -15], [-7, 1.6, -17]);
  assert.equal(sky?.sky, 'vancouver');
  const [window, street] = [cities[7][0].material, cities[8][0].material];
  assert.equal(street.clipIntersection, true);
  const opera = new Vector3(...toWorld(7, [-262, -26.7, -30]));
  const outside = new Vector3(...toWorld(7, [-80, 1.6, -79]));
  assert.ok(window.clippingPlanes!.every(p => p.distanceToPoint(opera) > 0));
  assert.ok(street.clippingPlanes!.every(p => p.distanceToPoint(opera) < 0));
  assert.ok(window.clippingPlanes!.some(p => p.distanceToPoint(outside) < 0));
  assert.ok(street.clippingPlanes!.some(p => p.distanceToPoint(outside) > 0));
});

test('the open passage shows the apartment only when it is in view', () => {
  const { cities, view } = fixture();
  view(1, [-5.45, 1.6, 5.4], [-5.45, 1.6, -2.8]);
  assert.equal(cities[0][0].visible, true);
  view(1, [-5.45, 1.6, 5.4], [-5.45, 1.6, 7]);
  assert.equal(cities[0][0].visible, false);
});

test('the hall can see Volta or Floqer through its opposite doors', () => {
  const { cities, doors, view } = fixture();
  doors[2].open = doors[3].open = 1;
  const eye: V3 = [-10.5, 2.6, TOUR_SHIFT + 34];
  view(11, eye, [-10.5, 2.6, TOUR_SHIFT + 48]);
  assert.equal(cities[12][0].visible, true);
  assert.equal(cities[10][0].visible, false);
  const back = view(11, eye, [-10.5, 1.6, TOUR_SHIFT + 24]);
  assert.equal(back?.sky, 'halifax');
  assert.equal(cities[10][0].visible, true);
  assert.equal(cities[12][0].visible, false);
});
