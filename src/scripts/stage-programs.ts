import type { Camera, Material, Object3D, WebGLRenderer, WebGLRenderTarget } from 'three';

/** Three's Material.clone omits shader hooks. Keep the original lighting program
 * when changing only a tint or adding a window mask. */
export function copyStageMaterial<T extends Material>(source: T): T {
  const copy = source.clone();
  copy.onBeforeCompile = source.onBeforeCompile;
  copy.customProgramCacheKey = source.customProgramCacheKey;
  return copy;
}

/** Poll every variant, including the back face of a transparent double-sided material. */
export function stagePrograms(renderer: WebGLRenderer, waitActive: () => Promise<void>) {
  const parallel = renderer.extensions.get('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
  const gl = renderer.getContext();
  const linked = new WeakSet<object>();
  const wait = async () => {
    await waitActive();
    if (!parallel) return; // WebGL has no nonblocking link query without this extension.
    const pending = new Set((renderer.info.programs ?? []).filter(p => !linked.has(p)));
    while (pending.size) {
      const live = new Set(renderer.info.programs ?? []);
      for (const p of pending) {
        if (!live.has(p)) pending.delete(p); // a replaced material may release a variant during the wait
        else if (gl.getProgramParameter(p.program as WebGLProgram, parallel.COMPLETION_STATUS_KHR)) {
          pending.delete(p); linked.add(p);
        }
      }
      if (pending.size) {
        await new Promise<void>(resolve => setTimeout(resolve, 4));
        await waitActive();
      }
    }
  };
  const compile = renderer.compileAsync.bind(renderer);
  renderer.compileAsync = async (...args) => {
    await waitActive();
    // compileAsync checks only currentProgram. The additional poll covers every
    // program produced by compile(), including the other transparent side.
    const result = await compile(...args);
    await wait();
    return result;
  };
  const collect = <T>(draw: () => T): T => {
    const r = renderer as WebGLRenderer & { stageCollectPrograms?: boolean };
    const previous = r.stageCollectPrograms;
    r.stageCollectPrograms = true;
    try { return draw(); } finally { r.stageCollectPrograms = previous; }
  };
  return {
    wait,
    collect,
    async scene(scene: Object3D, camera: Camera, target: WebGLRenderTarget | null) {
      await waitActive();
      const previous = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate;
      try {
        renderer.setRenderTarget(target);
        renderer.shadowMap.autoUpdate = true;
        collect(() => renderer.render(scene, camera));
      } finally {
        renderer.setRenderTarget(previous);
        renderer.shadowMap.autoUpdate = auto;
      }
      await wait();
    },
  };
}
