import { defineConfig } from 'vite';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Injects statically rendered sections into index.html (dev and build).
// Loaded by absolute URL at runtime (not bundled with the config) so copy edits in
// render.js show on reload; edits to data.js need a dev-server restart.
const renderUrl = pathToFileURL(resolve(process.cwd(), 'src/render.js')).href;

const base = process.env.BASE || '/';

export default defineConfig({
  base,
  plugins: [{
    name: 'static-sections',
    async transformIndexHtml(html) {
      const r = await import(/* @vite-ignore */ `${renderUrl}?t=${Date.now()}`);
      return html
        .replace('<!--HERO-->', r.renderHero())
        .replace('<!--HABITAT-->', r.renderHabitat())
        .replace('<!--THESIS-->', r.renderThesis())
        .replace('<!--WORK-->', r.renderWork())
        .replace('<!--CONCEPTS-->', r.renderConcepts())
        .replace('<!--PROCESS-->', r.renderProcess())
        .replace('<!--SEARCH-->', r.renderSearch())
        .replace('<!--UGC-->', r.renderUgc())
        .replace('<!--ORCHESTRATOR-->', r.renderOrchestrator())
        .replace('<!--CONTACT-->', r.renderContact())
        .replace('<!--JSONLD-->', r.renderJsonLd())
        .replace(/"\/(work|ugc)\//g, `"${base}$1/`);
    },
  }],
});
