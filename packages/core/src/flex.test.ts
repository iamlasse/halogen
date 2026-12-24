import { describe, expect, it } from 'vitest';
import type { Flex } from './contract.gen';
import { flexItem, flexRow } from './flex';

const flex = (from?: Flex['from']): Flex => ({ children: [], ...(from && { from }) });

describe('flexItem', () => {
    it('gives a growing component the room that is left (default)', () => {
        expect(flexItem(flex(), { grow: true })).toBe('min-w-0 flex-1');
        expect(flexItem(flex(), {})).toBe('min-w-0 flex-1');
    });

    it('keeps a component whose `grow` is `false` at the aside width', () => {
        expect(flexItem(flex(), { grow: false })).toBe('w-aside shrink-0');
    });

    it('scopes both to the row container size the layout names', () => {
        expect(flexItem(flex('lg'), { grow: true })).toBe('min-w-0 @lg:flex-1');
        expect(flexItem(flex('lg'), { grow: false })).toBe('@lg:w-aside @lg:shrink-0');
    });

    it('reads a null `grow` as growing', () => {
        expect(flexItem(flex('sm'), { grow: null })).toBe('min-w-0 @sm:flex-1');
    });
});

describe('flexRow', () => {
    it('is a row at once without a `from`, and from the container size with one', () => {
        expect(flexRow(undefined)).toBe('flex-row items-start');
        expect(flexRow('md')).toBe('@md:flex-row @md:items-start');
    });
});
