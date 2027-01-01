import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultClientConditions, defineConfig, searchForWorkspaceRoot } from 'vite';

// The frozen scenes the frame draws (`?scene=<region>`): the fork's corpus always, under `@conformance/`, and another
// edition's under `@corpus/` when `HALOGEN_CONFORMANCE` names its folder, so one frame can draw the very files another
// frame's render of them came from. A folder each, with its separator, since an alias takes the one after its name.
const own = fileURLToPath(new URL('../../conformance', import.meta.url)) + path.sep;
const other = process.env.HALOGEN_CONFORMANCE ? path.resolve(process.env.HALOGEN_CONFORMANCE) + path.sep : own;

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
            { find: /^@conformance\//, replacement: own },
            { find: /^@corpus\//, replacement: other },
            // The registry's components import the package's `cn`, and take the panel's.
            { find: /^cn$/, replacement: fileURLToPath(new URL('./src/lib/cn.ts', import.meta.url)) },
            // The panel's icon drawings ride each response, so `icon.vue` loads lucide's in the browser; the dev
            // server can't resolve a bare specifier there, and the alias makes it a folder of the harness's own.
            {
                find: /^@lucide\/vue\/dist\/esm\/icons\//,
                replacement: fileURLToPath(new URL('../../node_modules/@lucide/vue/dist/esm/icons/', import.meta.url)),
            },
        ],
        conditions: ['@halogenhq/source', ...defaultClientConditions],
    },
    // Another edition's corpus sits outside the workspace, and the dev server serves only what it is told to.
    server: { fs: { allow: [searchForWorkspaceRoot(process.cwd()), other] } },
    build: {
        outDir: fileURLToPath(new URL('./preview/dist', import.meta.url)),
        emptyOutDir: true,
        assetsInlineLimit: 0,
    },
});
