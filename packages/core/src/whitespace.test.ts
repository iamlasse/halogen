import { expect, it } from 'vitest';
import { isBlank } from './cell-values';
import { isBlankText, trim, trimEnd } from './whitespace';

it('treats next line as whitespace and keeps a byte order mark', () => {
    expect(isBlankText('\u0085\u3000')).toBe(true);
    expect(isBlankText('\ufeff')).toBe(false);
    expect(trim('\u0085\ufeff a \ufeff\u0085')).toBe('\ufeff a \ufeff');
    expect(trimEnd(' a\u0085')).toBe(' a');
});

it('calls absent values, blank text and empty lists blank', () => {
    expect(isBlank(null)).toBe(true);
    expect(isBlank(undefined)).toBe(true);
    expect(isBlank(' \u0085 ')).toBe(true);
    expect(isBlank([])).toBe(true);
    expect(isBlank(0)).toBe(false);
    expect(isBlank('a')).toBe(false);
    expect(isBlank([''])).toBe(false);
});

