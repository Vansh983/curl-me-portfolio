// Draft words and all slow-journey thresholds live together for the owner to review.
export const SLOW_STAGE = {
  fps: 30,
  slowMs: 5_000,
  sampleMs: 1_000,
  scrollGapMs: 200,
  line: 'Slow connection or device.',
  action: 'View the graphic version',
  dismiss: 'Dismiss notice',
} as const;

export interface StageSample { now: number; intervalMs: number; scrolling: boolean }
const notices = new WeakMap<HTMLElement, ReturnType<typeof createNotice>>();
let offered = false;

export function stageNotice(root: HTMLElement) {
  let notice = notices.get(root);
  if (!notice) { notice = createNotice(root); notices.set(root, notice); }
  return notice;
}

function createNotice(root: HTMLElement) {
  const panel = root.querySelector<HTMLElement>('[data-stage-notice]')!;
  const line = panel.querySelector<HTMLElement>('[role="status"]')!;
  const action = panel.querySelector<HTMLButtonElement>('[data-notice-graphic]')!;
  const dismiss = panel.querySelector<HTMLButtonElement>('[data-notice-dismiss]')!;
  const visitKey = 'journey:slow-notice';
  try { offered ||= sessionStorage.getItem(visitKey) === 'shown'; } catch { /* Storage is optional. */ }
  let enabled = true, sampleStart = 0, frames = 0, slowStart = 0, previousScroll = false;
  const show = () => {
    if (offered || !enabled || document.hidden || root.dataset.stage === 'skipped') return;
    offered = true;
    try { sessionStorage.setItem(visitKey, 'shown'); } catch { /* The document flag still prevents repeats. */ }
    panel.hidden = false;
    line.textContent = SLOW_STAGE.line;
  };
  const close = () => { panel.hidden = true; };
  for (const type of ['keydown', 'keyup']) panel.addEventListener(type, event => {
    if (['Enter', 'Space'].includes((event as KeyboardEvent).code)) event.stopPropagation();
  });
  action.addEventListener('click', () => {
    close();
    const graphic = root.querySelector<HTMLButtonElement>('[data-view="graphic"]');
    graphic?.click();
    graphic?.focus();
  });
  dismiss.addEventListener('click', () => {
    close();
    root.querySelector<HTMLButtonElement>('[data-view="scroll"]')?.focus();
  });
  const reset = () => { sampleStart = frames = slowStart = 0; previousScroll = false; };
  document.addEventListener('visibilitychange', reset);
  return {
    setActive(active: boolean) {
      enabled = active;
      if (!active) reset();
    },
    sample({ now, intervalMs, scrolling }: StageSample) {
      if (offered || !enabled || document.hidden) { reset(); return; }
      // Startup offers Graphic directly. Only sustained slow scrolling after
      // the first frame needs a separate notice.
      const eligible = scrolling;
      if (!eligible || !previousScroll) { sampleStart = now; frames = 0; slowStart = 0; }
      else {
        frames++;
        const elapsed = now - sampleStart;
        if (elapsed >= SLOW_STAGE.sampleMs) {
          if (intervalMs > 0 && frames * 1000 / elapsed < SLOW_STAGE.fps) {
            slowStart ||= sampleStart;
            if (now - slowStart >= SLOW_STAGE.slowMs) show();
          } else slowStart = 0;
          sampleStart = now; frames = 0;
        }
      }
      previousScroll = eligible;
    },
  };
}
