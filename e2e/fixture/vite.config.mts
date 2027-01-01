import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// The fixture runs against the built package, so these tests exercise the
// files that get published. Run `pnpm build:lib` first.
const dist = fileURLToPath(new URL('../../dist', import.meta.url));

export default defineConfig({
  // The published stylesheet is plain CSS; skip the site's Next.js PostCSS config.
  css: { postcss: {} },
  resolve: {
    alias: [
      { find: '@tantainnovative/ndpr-toolkit/styles', replacement: `${dist}/styles.css` },
      { find: /^@tantainnovative\/ndpr-toolkit\/(.+)$/, replacement: `${dist}/$1.mjs` },
    ],
  },
});
