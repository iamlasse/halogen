let loading = 0;
let loaded: (() => void)[] = [];

// The counter that `Loading` holds while it is mounted: in a boundary's fallback, in an icon's placeholder, and beside
// anything else that waits for its code outside a boundary, such as the docs preview's toasts until `toast()` has
// added them.
export function loadingStarted() {
    loading += 1;
}

export function loadingEnded() {
    loading -= 1;
    if (loading === 0) for (const resolve of loaded.splice(0)) resolve();
}

// Resolves once no loading place is mounted, or `undefined` when none is.
export function whenLoaded(): Promise<void> | undefined {
    return loading === 0 ? undefined : new Promise((resolve) => loaded.push(resolve));
}
