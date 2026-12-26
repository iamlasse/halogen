import { defineAsyncComponent, type Component } from 'vue';

type Part = { name: string; load: () => Promise<Component> };

// The lazy components of the modules that have run, but those that `loadParts` has loaded.
const parts = new Set<Part>();

// The component that `load`'s module exports as `name`, loaded on first draw. The `import()` stays at the call,
// where the bundler reads it.
export function lazyExport<M extends Record<string, Component>, K extends keyof M & string>(
    load: () => Promise<M>,
    name: K,
): Component {
    parts.add({ name, load: () => load().then((module) => module[name]) });
    // The component itself, not a `{ default }` wrapper — Vue reads the wrapper as a component with no render.
    return defineAsyncComponent(() => load().then((module) => module[name]));
}

// Loads the code of the lazy components that `isDrawn` picks by name, and of those that it brings.
export async function loadParts(isDrawn: (name: string) => boolean): Promise<void> {
    for (;;) {
        const next = [...parts].filter(({ name }) => isDrawn(name));
        if (next.length === 0) return;
        for (const part of next) parts.delete(part);
        await Promise.all(next.map(({ load }) => load()));
    }
}

// React's `ssr.ts` also reads `drawnBy` — the names a server render drew — which waits for the vue renderer's
// SSR slice; nothing on the vue side renders on a server yet.
