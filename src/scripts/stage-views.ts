import { Box3, Fog, Frustum, Matrix4, Mesh, Plane, Points, Vector3, type Material, type Object3D, type PerspectiveCamera, type Scene } from 'three';
import { SETS, type Opening, type V3 } from '../lib/stage/sets.ts';
import { airAt, WALK } from '../lib/stage/walk.ts';
import { toWorld, turnDir } from '../lib/stage/world.ts';
import { copyStageMaterial } from './stage-programs.ts';

/** The actual aperture, including the room's rotation and raised floor. */
function opening(set: number, wall: Opening['wall']) {
  const { shell, at = [0, 0, 0] } = SETS[set];
  const hole = shell?.openings.find(o => o.wall === wall);
  if (!shell || !hole) throw new Error(`Missing opening on ${SETS[set].id} ${wall}`);
  const axis = wall[0] === 'x' ? 'x' : 'z', side = wall[1] === '+' ? 1 : 0;
  const edge = shell[axis][side], floor = (shell.y ?? 0) + (hole.sill ?? 0);
  const corner = (sign: number, height: number) => {
    const along = hole.at + sign * hole.w / 2;
    const p: V3 = [at[0] + (axis === 'x' ? edge : along), at[1] + floor + height, at[2] + (axis === 'z' ? edge : along)];
    return new Vector3(...toWorld(set, p));
  };
  const corners = [corner(-1, 0), corner(1, 0), corner(1, hole.h), corner(-1, hole.h)];
  const sign = side ? 1 : -1;
  const normal = new Vector3(...turnDir(set, axis === 'x' ? [sign, 0, 0] : [0, 0, sign]));
  const face = new Plane().setFromNormalAndCoplanarPoint(normal, corners[0]);
  // Include both faces of the jamb and the camera near plane while crossing it.
  return { corners, face, bounds: new Box3().setFromPoints(corners).expandByScalar(0.35) };
}

/** A cone through the window. The reverse planes keep a second city out of
 * that same patch of glass when the window and the exit share a frame. */
function windowMask({ corners }: ReturnType<typeof opening>) {
  const inside = corners.map(() => new Plane()), outside = corners.map(() => new Plane());
  const centre = corners[0].clone().lerp(corners[2], 0.5);
  const update = (eye?: Vector3) => {
    for (let i = 0; i < 4; i++) {
      const plane = inside[i];
      if (eye) {
        plane.setFromCoplanarPoints(eye, corners[i], corners[(i + 1) % 4]);
        if (plane.distanceToPoint(centre) < 0) plane.negate();
        outside[i].copy(plane).negate();
      } else {
        // Keep the same shader variant even when the two views don't overlap.
        plane.setComponents(0, 1, 0, 10000);
        outside[i].setComponents(0, 1, 0, 10000);
      }
    }
  };
  update();
  return { inside, outside, update };
}

interface Door { sides: [number, number]; open: number }

/** A door can be opened from either side in Walk, far ahead of the scroll cue.
 * Use the current view and leaf position, never a chapter or distance cutoff. */
export function stageViews(cities: Object3D[][], doors: Door[], camera: PerspectiveCamera, harbourEdge: Object3D) {
  const passage = opening(0, 'z+'), hall = opening(7, 'x+'), exit = opening(7, 'z-');
  const bean = opening(7, 'x-'), volta = opening(10, 'z+'), office = opening(12, 'z-');
  const toronto = windowMask(passage), sydney = windowMask(bean);
  const vancouver = airAt(WALK.from.c), halifax = airAt(WALK.out);
  const door = (a: number, b: number) => doors.find(d => d.sides.includes(a) && d.sides.includes(b))!;
  const lectureDoor = door(6, 7), streetDoor = door(7, 8), wingDoor = door(10, 11), officeDoor = door(11, 12);
  const frustum = new Frustum(), matrix = new Matrix4();
  const visible = (aperture: ReturnType<typeof opening>) => frustum.intersectsBox(aperture.bounds);
  const show = (set: number, on: boolean) => { for (const root of cities[set]) root.visible = on; };

  // Only the two places with overlapping skies need masks. Isolate shared
  // materials (especially the promenade water) before warming their shaders.
  for (const set of [0, 7, 8]) {
    const planes = set === 0 ? toronto.inside : set === 7 ? sydney.inside : sydney.outside;
    const copies = new Map<Material, Material>();
    const clip = (material: Material) => {
      let copy = copies.get(material);
      if (!copy) {
        copy = copyStageMaterial(material);
        copy.clippingPlanes = planes;
        copy.clipIntersection = set === 8;
        copies.set(material, copy);
      }
      return copy;
    };
    for (const root of cities[set]) root.traverse(o => {
      if (!(o instanceof Mesh || o instanceof Points)) return;
      o.material = Array.isArray(o.material) ? o.material.map(clip) : clip(o.material);
    });
  }

  // The Opera House is 260 m away. The auditorium's fog ends at 200 m.
  // Use the harbour's own haze on its distant meshes, leaving the hall alone.
  const { color, near, far } = SETS[7].fog, harbour = new Fog(color, near, far);
  for (const root of cities[7]) root.traverse(o => {
    if (!(o instanceof Mesh)) return;
    let savedFog: Scene['fog'];
    o.onBeforeRender = (_, scene) => { savedFog = scene.fog; scene.fog = harbour; };
    o.onAfterRender = (_, scene) => { scene.fog = savedFog; };
  });

  return (set: number) => {
    if (set === 0) toronto.update();
    if (set === 6) sydney.update();
    if (set !== 1 && set !== 6 && set !== 7 && set !== 8 && set !== 11) return;
    camera.updateWorldMatrix(false, false);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const eye = camera.position;
    if (set === 1) {
      show(0, visible(passage));
      toronto.update(passage.face.distanceToPoint(eye) > 0 ? eye : undefined);
    } else if (set === 6) {
      harbourEdge.visible = lectureDoor.open > 0 && visible(hall);
      show(7, harbourEdge.visible);
    } else if (set === 7 || set === 8) {
      const through = streetDoor.open > 0 && visible(exit);
      const window = visible(bean) && bean.face.distanceToPoint(eye) < 0;
      show(7, window && (set === 7 || through));
      show(8, set === 8 || through);
      sydney.update(window && through ? eye : undefined);
      if (set === 7 && through) return vancouver;
    } else {
      const back = wingDoor.open > 0 && visible(volta);
      show(10, back);
      show(12, officeDoor.open > 0 && visible(office));
      if (back) return halifax;
    }
  };
}
