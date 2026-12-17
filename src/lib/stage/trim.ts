// Fine parts share one mesh per prop, including when the rest of it is in a lightmap.
import { Sink, type V3 } from './rig.ts';
import { M, piece, type Built } from './part.ts';

export const trim = (s: Sink): Built => piece(s.out(), M('modelTrim'), { tint: true });

/** A tapered cap with a dark skirt and a narrow shoulder that catches the light. */
function key(s: Sink, x: number, y: number, z: number, w: number, d: number, dark: boolean) {
  const ring = (inset: number, dy: number): V3[] => {
    const a = w / 2 - inset, b = d / 2 - inset;
    return [[x - a, y + dy, z + b], [x + a, y + dy, z + b], [x + a, y + dy, z - b], [x - a, y + dy, z - b]];
  };
  const base = ring(0, dark ? -0.003 : -0.011), rim = ring(0.0005, -0.001), top = ring(0.0016, 0);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    s.color(dark ? '#191B20' : '#918B80').quad(base[i], base[j], rim[j], rim[i]);
    s.color(dark ? '#595C61' : '#F3EFE3').quad(rim[i], rim[j], top[j], top[i]);
  }
  s.color(dark ? '#36393F' : '#D9D5CB').quad(top[0], top[1], top[2], top[3]);
}

export function desktopKeys(): Built {
  const s = new Sink();
  for (let r = 0; r < 6; r++) for (let c = 0; c < 15; c++) {
    const space = r === 5 && c === 4;
    if (r === 5 && c > 4 && c < 10) continue;
    const width = space ? 6 : 1;
    key(s, -0.2 + (c + (width - 1) / 2) * 0.0285, 0.032, -0.055 + r * 0.022, width * 0.0285 - 0.003, 0.021, false);
  }
  return trim(s);
}

/** The flat inset on the existing chassis becomes the keyboard well. */
export function laptopTrim(): Built {
  const s = new Sink();
  const rows = [[1, 13, 1], [1, 12, 2], [1.5, 12, 1.5], [1.75, 11, 2.25], [2.25, 10, 2.75]];
  const pitch = 0.0178;
  for (let row = 0; row < 6; row++) {
    const widths = row === 5 ? [1, 1, 1, 1.5, 5.5, 1.5, 1.5, 1, 1]
      : [rows[row][0], ...Array(rows[row][1]).fill(1), rows[row][2]];
    let edge = -7.5 * pitch;
    for (const width of widths) {
      key(s, edge + width * pitch / 2, 0.021, 0.028 + row * 0.0166, width * pitch - 0.002, 0.0146, true);
      edge += width * pitch;
    }
  }
  s.color('#93979C').box(0, 0.0185, 0.17, 0.097, 0.002, 0.057);
  s.color('#292B2F').box(0, 0.018, 0.005, 0.25, 0.008, 0.009);
  // Lid reveal, in the same frame as the screen. The glass remains unobstructed.
  const start = s.count;
  s.color('#191B20');
  for (const x of [-0.149, 0.149]) s.box(x, 0.105, 0.0005, 0.007, 0.205, 0.001);
  s.box(0, 0.009, 0.0005, 0.291, 0.011, 0.001).box(0, 0.204, 0.0005, 0.291, 0.007, 0.001);
  s.rotateX(0, 0, -0.26, start);
  return trim(s);
}

/** The paper sits between the boards. Keep the shelf's colours and leave every spine unlettered. */
export function bindBook(s: Sink, z: number, height: number, thickness: number, index: number) {
  const w = thickness - 0.005;
  s.color(index % 3 ? '#CFBFA0' : '#E4DACA').box(-0.002, height, z, 0.151, 0.0016, w);
  s.color('#AE9874');
  for (const side of [-1, 1]) s.box(-0.002, height + 0.0009, z + side * w * 0.25, 0.15, 0.0003, 0.0004);
  s.color(index % 3 ? '#CCA56B' : '#DCD5BE');
  for (const x of [-0.0802, 0.0802]) {
    for (const y of [0.016, height - 0.015]) {
      s.box(x, y, z, 0.0016, 0.002, w);
      if (index % 2) s.box(x, y + 0.005, z, 0.0016, 0.001, w);
    }
    if (index % 3 !== 1) s.box(x, height * 0.69, z, 0.0016, 0.007, w * 0.7);
  }
}

/** Each campus block keeps its original glass. Build the frame from the same opening. */
export function campusGlazing() {
  const pane = new Sink(), frames = new Sink();
  const angle = { east: Math.PI / 2, south: Math.PI, west: -Math.PI / 2, north: 0 };
  function add(side: keyof typeof angle, x: number, y: number, z: number, w = 1.1, h = 1.5) {
    const lateral = side === 'east' || side === 'west';
    pane.box(x, y, z, lateral ? 0.012 : w, h, lateral ? w : 0.012);
    const start = frames.count;
    frames.color('#46535E');
    for (const u of [-w / 2, w / 2]) frames.box(u, 0, 0.025, 0.058, h, 0.052);
    for (const v of [-h / 2, h / 2]) frames.box(0, v, 0.025, w + 0.058, 0.055, 0.052);
    frames.box(0, h * 0.23, 0.015, w, 0.033, 0.027);
    const bays = Math.ceil(w / 1.2);
    for (let j = 1; j < bays; j++) frames.box(w * (j / bays - 0.5), 0, 0.018, 0.04, h, 0.035);
    frames.color('#AAA69F').box(0, -h / 2 - 0.045, 0.046, w + 0.13, 0.052, 0.1);
    frames.rotateY(0, 0, angle[side], start).translate(x, y, z, start);
  }
  return { add, parts: () => [piece(pane.out(), M('campusPane')), trim(frames)] };
}
