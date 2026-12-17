import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial, type MeshStandardMaterial } from 'three';
import { CONDO } from '../lib/stage/sets.ts';

// Apply to the studio's material instances only. The same chair, lamp and
// monitor also appear under completely different lighting in later rooms.
const finishes: Record<string, string> = {
  'mat:condoWall': '#68615B',
  'mat:condoCeiling': '#514D47',
  'mat:condoBrick': '#AA9583',
  'mat:condoFloor': '#DCBAA0',
  'mat:skirting': '#BD9570',
  'mat:windowFrame': '#393248',
  'mat:deskTop': '#433C36',
  'mat:deskLeg': '#373144',
  'mat:aluminium': '#BBA793',
  'mat:rugGrey': '#626064',
  BedDuvet: '#52667A',
  BedPillowWhite: '#E9D5B9',
  BedGray: '#726176',
};

export function studioFinish(m: MeshStandardMaterial, surface: string) {
  const colour = finishes[surface];
  if (colour) m.color.set(colour);
  if (surface === 'mat:condoBrick') {
    m.normalScale.setScalar(0.42);
    m.aoMapIntensity = 0.45;
  } else if (surface === 'mat:deskTop') {
    m.roughness = 0.63;
  } else if (surface === 'mat:ledStrip') {
    m.emissive.set('#FFB766');
    m.emissiveIntensity = 2.1;
  } else if (surface === 'Plain Natural Texture') {
    // The shade was clipping to white. Let its paper take some of the warm light.
    m.emissive.set('#FFCC91');
    m.emissiveIntensity = 1.35;
  } else if (surface === 'desk_lamp_arm_01_light') {
    m.emissive.set('#FFBB70');
    m.emissiveIntensity = 2;
  }
}

type Shader = Parameters<MeshStandardMaterial['onBeforeCompile']>[0];

// Light scattered between the window and the skyline. The nearby roofs stay
// dark and the far edge of the lake blends into the band of light on the dome.
export function skylineAir(shader: Shader) {
  shader.vertexShader = 'varying vec3 vCity;\n' + shader.vertexShader.replace(
    '#include <project_vertex>',
    '#include <project_vertex>\nvCity = mvPosition.xyz;',
  );
  shader.fragmentShader = 'varying vec3 vCity;\n' + shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `float distanceToEye = length(vCity);
     vec3 haze = mix(vec3(0.085, 0.105, 0.23), vec3(0.34, 0.16, 0.215), smoothstep(650.0, 2370.0, distanceToEye));
     float density = 0.026 + 0.18 * smoothstep(45.0, 1050.0, distanceToEye)
                   + 0.78 * smoothstep(920.0, 2450.0, distanceToEye);
     outgoingLight = mix(outgoingLight, haze, density);
     #include <opaque_fragment>`,
  );
}

// The glass only reflects the studio's existing lights. Mirror their positions
// across the pane and intersect the eye ray with their depths, with no second camera.
export function studioGlass() {
  const glass = new Mesh(new PlaneGeometry(CONDO.glass, CONDO.h), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `
      varying vec3 vPane;
      void main() {
        vPane = (modelMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vPane, 1.);
      }`,
    fragmentShader: `
      varying vec3 vPane;
      float reflection(vec2 slope, vec3 lamp, vec2 radius) {
        vec2 offset = (vPane.xy + slope * (lamp.z - vPane.z) - lamp.xy) / radius;
        float d = dot(offset, offset);
        return 0.68 / (1.0 + d*d) + 0.32 / (1.0 + 0.1*d);
      }
      void main() {
        vec3 eye = cameraPosition - vPane;
        vec2 slope = -eye.xy / max(eye.z, 0.001);
        float glow = reflection(slope, vec3(-7.1, 2.7, -1.02), vec2(0.31, 0.085));
        glow += reflection(slope, vec3(-6.55, 2.75, 0.2), vec2(0.19, 0.065));
        glow += reflection(slope, vec3(-8.7, 1.03, 0.44), vec2(0.065));
        float edge = 1.0 - normalize(eye).z;
        gl_FragColor = vec4(vec3(1.0, 0.62, 0.31) * glow * 0.115
          + vec3(0.024, 0.036, 0.065) * edge * edge, 1.0);
      }`,
  }));
  glass.position.set((CONDO.x[0] + CONDO.x[1]) / 2, CONDO.h / 2, CONDO.z[0]);
  glass.raycast = () => {};
  glass.name = 'studioGlass';
  return glass;
}

// Project in metres. The duvet's original texture is cut into many small
// islands, so a woven stripe in its colour map would jump at each seam.
export function studioDetail(shader: Shader, prop?: string) {
  shader.vertexShader = 'varying vec3 vWeave;\n' + shader.vertexShader.replace(
    '#include <project_vertex>',
    '#include <project_vertex>\nvWeave = (modelMatrix * vec4(transformed, 1.0)).xyz;',
  );
  shader.fragmentShader = 'varying vec3 vWeave;\n' + shader.fragmentShader;
  if (prop === 'ceiling') {
    // The soft light transmitted through the paper shade falls back on the ceiling.
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 offset = vWeave.xz - vec2(-7.1, -1.02);
      float falloff = 1.0 + 4.5 * dot(offset, offset);
      outgoingLight += vec3(0.54, 0.29, 0.12) / (falloff * falloff);
      #include <opaque_fragment>`);
    return;
  }
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
      float edge = ${prop === 'rugGrey'
        ? 'min(1.2 - abs(vWeave.x + 5.1), 0.9 - abs(vWeave.z + 1.85))'
        : '-6.46 - vWeave.x - 0.57 * max(0.0, 0.52 - vWeave.y)'};
      float aa = max(fwidth(edge), 0.001);
      float band = 1.0 - smoothstep(0.028 - aa, 0.028 + aa, abs(edge - 0.135));
      float piping = 1.0 - smoothstep(0.005 - aa, 0.005 + aa, abs(abs(edge - 0.135) - 0.058));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(1.7, 1.45, 1.23), band);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.57, 0.39, 0.215), piping * 0.75);
    `,
  );
}
