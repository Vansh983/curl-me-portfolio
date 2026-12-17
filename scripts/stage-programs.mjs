// Three r185's compile() omits shadow materials and render-time clipping state.
// This opt-in collection mode follows setProgram's normal variant selection, but
// returns before uniform/attribute queries or a draw. Shader source is untouched.
export function collectStagePrograms(source) {
  const insertions = [
    ['const program = setProgram( camera, scene, geometry, material, object );',
      '\n\t\t\tif ( _this.stageCollectPrograms === true ) return;'],
    ['let refreshProgram = false;',
      null],
  ];
  for (const [anchor, after] of insertions) {
    if (source.split(anchor).length !== 2) throw new Error(`Three renderer changed: stage preparation anchor ${anchor}`);
    source = source.replace(anchor, after === null
      ? `if ( _this.stageCollectPrograms === true ) return program;\n\n\t\t\t${anchor}`
      : anchor + after);
  }
  return source;
}

const rendererFile = /[/\\]three[/\\](?:build[/\\]three\.module|src[/\\]renderers[/\\]WebGLRenderer)\.js$/;
const transform = (source, id) => rendererFile.test(id) ? { code: collectStagePrograms(source), map: null } : undefined;

export default function stagePrograms() {
  return {
    name: 'stage-program-preparation',
    enforce: 'pre',
    transform,
    config() {
      // The dev dependency optimizer must receive the same two hooks as builds.
      return { optimizeDeps: { rolldownOptions: { plugins: [{ name: 'stage-program-preparation', transform }] } } };
    },
  };
}
