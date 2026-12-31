// Bundles the React Bits islands and the stylesheet into /assets.
// Edit files in _src, run `npm run build`, commit the result.
import { build } from 'esbuild';
import { readFile, rm } from 'node:fs/promises';

// Motion lazily fetches its drag and layout features. Nothing here uses them,
// and leaving them in splits the shared code into many tiny extra requests.
const dropUnusedMotionFeatures = {
  name: 'drop-unused-motion-features',
  setup(b) {
    b.onLoad({ filter: /motion-async[\\/]loaders\.mjs$/ }, async ({ path }) => ({
      contents: (await readFile(path, 'utf8')).replace(/import\('[^']+'\)/g, 'Promise.resolve({})'),
      loader: 'js'
    }));
  }
};

const out = 'assets/js/islands';
await rm(out, { recursive: true, force: true });

await Promise.all([
  build({
    entryPoints: ['_src/islands.jsx'],
    outdir: out,
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: 'es2020',
    jsx: 'automatic',
    chunkNames: '[name]-[hash]',
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.css': 'empty' }, // component CSS ships in styles.min.css
    plugins: [dropUnusedMotionFeatures],
    banner: { js: '/*! Includes React Bits (c) 2026 David Haz, MIT + Commons Clause, reactbits.dev */' },
    logLevel: 'info'
  }),
  build({
    entryPoints: { 'styles.min': '_src/styles.css' },
    outdir: 'assets/css',
    bundle: true,
    minify: true,
    logLevel: 'info'
  })
]);
