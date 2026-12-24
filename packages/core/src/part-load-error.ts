// The code of a part that a lazy import loads didn't arrive.
export class PartLoadError extends Error {
    override name = 'PartLoadError';
}

const failed = new Set<() => void>();

export function onRetry(reset: () => void) {
    failed.add(reset);
}

// A renderer keeps the failure of a lazy import for good, so each that failed starts anew.
export function resetFailedParts() {
    for (const reset of failed) reset();
    failed.clear();
}
