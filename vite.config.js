import { defineConfig } from 'vite';

// More than 500 small files are needed before you can play, and every file only says which ones it needs once it is there:
// a long row of questions to the server, one after the other. This plugin writes the whole list into index.html (link rel="modulepreload"),
// so that they all come at the same time while you are choosing a save. Preloading only fetches; what runs, and in which order, stays exactly the same.
// The list follows from the code itself: everything BootSequence.js imports, and everything those files import. What is only needed later
// (districts, rooms, the physics) is not in it. LATER = parts that do start by themselves after the start: also in the list, at the end.
const LATER = ['street/Walk3D.js'];
function preloadBoot() {
  return { name: 'preload-boot', transformIndexHtml: { order: 'post', handler(html, { bundle }) {
    if (!bundle) return html; const of = new Map(Object.values(bundle).filter(c => c.type === 'chunk').map(c => [c.fileName, c])), find = n => [...of.values()].find(c => c.facadeModuleId?.replaceAll('\\', '/').endsWith('/src/' + n)), done = new Set();
    const add = f => { const c = of.get(f); if (!c || done.has(f)) return; done.add(f); c.imports.forEach(add); }, boot = find('boot/BootSequence.js'); if (!boot) throw new Error('preload-boot: BootSequence.js not found');
    add(boot.fileName); boot.dynamicImports.forEach(add); for (const n of LATER) find(n)?.dynamicImports.filter(f => !/districts|rapier/.test(f)).forEach(add);
    const tags = [...done].map(f => `<link rel="modulepreload" crossorigin fetchpriority="low" href="/${f}">`).join('\n'); console.log(`preload-boot: ${done.size} files`); return html.replace('</body>', `${tags}\n</body>`);
  } } };
}

// The game boots through a long chain of `await import(...)` calls with top-level await.
// Merging modules into shared chunks can deadlock such chains (a dynamically imported module
// may end up in the same chunk as an ancestor that is still awaiting it). `preserveModules`
// keeps one output file per source module, so the browser evaluates exactly the same module
// graph as during development. Target es2022 = iOS Safari 15+ (top-level await).
export default defineConfig({
  plugins: [preloadBoot()],
  worker: { format: 'es', rollupOptions: { output: { entryFileNames: 'js/city/[name]-[hash].js' } } },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
    modulePreload: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      preserveEntrySignatures: 'strict',
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
      },
    },
  },
});
