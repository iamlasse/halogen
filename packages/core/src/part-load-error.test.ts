import { describe, expect, it, vi } from 'vitest';
import { onRetry, PartLoadError, resetFailedParts } from './part-load-error';

describe('part-load-error', () => {
    it('names itself, so a boundary tells it from any other failure', () => {
        expect(new PartLoadError('gone').name).toBe('PartLoadError');
        expect(new PartLoadError('gone')).toBeInstanceOf(Error);
    });

    it('starts anew each part that failed, once', () => {
        const first = vi.fn();
        const second = vi.fn();
        onRetry(first);
        onRetry(second);
        resetFailedParts();
        expect(first).toHaveBeenCalledOnce();
        expect(second).toHaveBeenCalledOnce();
        resetFailedParts();
        expect(first).toHaveBeenCalledOnce();
    });
});
