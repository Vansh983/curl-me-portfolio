import { deliveryUrl } from '../lib/stage/delivery.ts';
import type { Frame } from '../lib/stage/dolly.ts';
import { CONDO, DOORS } from '../lib/stage/sets.ts';
import { BRICK } from '../lib/stage/world.ts';

// TRP's Toronto rooftop recording, CC0. https://freesound.org/people/TRP/sounds/572530/
// Create the context synchronously in the visitor's gesture. Only then fetch the loop.
function createLoop() {
  const context = new AudioContext();
  const source = context.createBufferSource();
  const glass = context.createBiquadFilter();
  const stereo = context.createStereoPanner();
  const level = context.createGain();
  glass.type = 'lowpass';
  glass.Q.value = -3;
  level.gain.value = 0;
  source.connect(glass).connect(stereo).connect(level).connect(context.destination);
  const request = new AbortController();
  const load = async () => {
    const response = await fetch(deliveryUrl('/assets/stage/toronto-night.mp3'), { signal: request.signal });
    if (!response.ok) throw new Error('Traffic audio unavailable');
    source.buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (request.signal.aborted) return;
    source.loop = true;
    source.start();
  };
  const ready = load();
  let timer = 0;
  let volume = 0, pan = 0, cutoff = 0;
  return {
    async play() {
      clearTimeout(timer);
      await Promise.all([context.resume(), ready]);
    },
    pause() {
      volume = 0;
      level.gain.setTargetAtTime(0, context.currentTime, 0.015);
      timer = window.setTimeout(() => void context.suspend(), 150);
    },
    listen({ cam, look }: Frame) {
      if (!source.buffer) return; // Start the fade once the first sample can play.
      const [x, , z] = cam;
      const near = Math.max(0, Math.min(1, (CONDO.z[1] - z) / (CONDO.z[1] - CONDO.z[0])));
      // Roll off at both thresholds, including the brick passage on the way home.
      const brick = BRICK.x - x + Math.max(0, Math.abs(z - BRICK.z) - DOORS.brick.w / 2);
      const inside = Math.max(0, Math.min(1, (CONDO.z[1] - z) / 0.7, brick / 0.8));
      const gain = (0.16 + near * 0.5) * inside * inside;
      const hz = 680 + 1900 * near;
      // Project a point beyond the middle of the glass onto the listener's right.
      // Keep the image broad even when the window is directly to one side.
      const dx = look[0] - x, dz = look[2] - z;
      const wx = (CONDO.x[0] + CONDO.x[1]) / 2 - x, wz = CONDO.z[0] - 2 - z;
      const side = 0.55 * (dx * wz - dz * wx) / Math.max(0.001, Math.hypot(dx, dz) * Math.hypot(wx, wz));
      const now = context.currentTime;
      if (Math.abs(gain - volume) > 0.0001) {
        volume = gain;
        level.gain.setTargetAtTime(volume, now, 0.075);
      }
      if (Math.abs(hz - cutoff) > 1) {
        cutoff = hz;
        glass.frequency.setTargetAtTime(cutoff, now, 0.08);
      }
      if (Math.abs(side - pan) > 0.001) {
        pan = side;
        stereo.pan.setTargetAtTime(pan, now, 0.045);
      }
    },
    dispose() {
      clearTimeout(timer);
      request.abort();
      void context.close();
    },
  };
}

export function createTraffic(button: HTMLButtonElement) {
  if (typeof AudioContext === 'undefined') return;
  let loop: ReturnType<typeof createLoop> | undefined;
  let enabled = false;
  const sync = async () => {
    if (!enabled || button.hidden) return loop?.pause();
    try {
      loop ??= createLoop();
      await loop.play();
    } catch {
      // Keep Walk available on a failed request and allow a fresh attempt.
      loop?.dispose();
      loop = undefined;
      enabled = false;
      button.setAttribute('aria-pressed', 'false');
    }
  };
  const toggle = () => {
    if (button.hidden) return;
    enabled = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    void sync();
  };
  button.addEventListener('click', toggle);
  return {
    toggle,
    update(frame?: Frame) {
      const outside = frame?.set !== 0;
      if (button.hidden !== outside) {
        button.hidden = outside;
        if (enabled) void sync();
      }
      if (!outside && enabled) loop?.listen(frame);
    },
    dispose() {
      button.removeEventListener('click', toggle);
      button.hidden = true;
      loop?.dispose();
    },
  };
}
