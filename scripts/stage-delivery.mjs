// Hashes and copies public assets for immutable production URLs.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAPTOP_QUERY } from '../src/lib/view-mode.ts';

/** Stable URLs by content: a changed model never reuses a year-cached URL. */
export function deliveryManifest(publicDir) {
  return readdirSync(join(publicDir, 'assets'), { recursive: true }).filter((file) => /\.(glb|webp|png|jpe?g|mp4|mp3)$/.test(file)).map((file) => {
    const source = join(publicDir, 'assets', file), content = readFileSync(source);
    const hash = createHash('sha256').update(content).digest('hex').slice(0, 16);
    const path = relative(publicDir, source).replaceAll('\\', '/');
    return { path: `/${path}`, versioned: `/${path.replace(/^assets\//, `assets/versioned/${hash}/`)}`, content };
  });
}

/** @returns {import('astro').AstroIntegration} */
export default function stageDelivery() {
  let files = [];
  return {
    name: 'stage-delivery',
    hooks: {
      'astro:config:setup': ({ command, config, updateConfig }) => {
        files = command === 'build' ? deliveryManifest(fileURLToPath(config.publicDir)) : [];
        updateConfig({ vite: { define: { __STAGE_ASSET_URLS__: JSON.stringify(Object.fromEntries(files.map((file) => [file.path, file.versioned]))) } } });
      },
      'astro:build:done': async ({ dir }) => {
        for (const file of files) {
          const destination = join(fileURLToPath(dir), file.versioned.slice(1));
          await mkdir(dirname(destination), { recursive: true });
          await writeFile(destination, file.content);
        }
        // modulepreload's media handling is not a viewport gate in every browser.
        // Create the link only on laptops, before the home controller import chain.
        const output = fileURLToPath(dir), chunks = readdirSync(join(output, '_astro'));
        const runtime = chunks.find(file => /^stage-run\..*\.js$/.test(file));
        if (!runtime) throw new Error('Stage runtime chunk missing from delivery output');
        const homepage = join(output, 'index.html'), html = readFileSync(homepage, 'utf8');
        const preload = `<script>if(matchMedia(${JSON.stringify(LAPTOP_QUERY)}).matches){const l=document.createElement('link');l.rel='modulepreload';l.href=${JSON.stringify(`/_astro/${runtime}`)};l.crossOrigin='anonymous';document.head.appendChild(l)}</script>`;
        await writeFile(homepage, html.replace('</head>', `${preload}</head>`));
      },
    },
  };
}
