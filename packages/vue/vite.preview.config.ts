import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defaultClientConditions, defineConfig } from 'vite';

// The preview harness (`preview/`), which draws the renderer's ported components on a fixture's props in the panel's
// stylesheet and fonts, so a slice is walked in a browser before the panel's pages exist. Its paths are relative, so it
// serves from any folder: `vite build --config vite.preview.config.ts --outDir <folder>`. It is part of neither the
// panel's bundle nor the published package.
export default defineConfig({
    root: fileURLToPath(new URL('./preview', import.meta.url)),
    base: './',
    publicDir: false,
    plugins: [vue(), tailwindcss()],
    resolve: {
        alias: [
            { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
            // The registry's components import the package's `cn`, and take the panel's.
            { find: /^cn$/, replacement: fileURLToPath(new URL('./src/lib/cn.ts', import.meta.url)) },
        ],
        conditions: ['@halogenhq/source', ...defaultClientConditions],
    },
    build: {
        outDir: fileURLToPath(new URL('./preview/dist', import.meta.url)),
        emptyOutDir: true,
        assetsInlineLimit: 0,
    },
});
