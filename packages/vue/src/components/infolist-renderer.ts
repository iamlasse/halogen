import type { EntryStates } from '@halogenhq/core';
import type { PerSize } from '@halogenhq/core/grid';

// The states that an infolist's items draw from: the record's values and each entry's url, the states of the lazy
// sections that have loaded, by the section's key, and the infolist's grid columns. Inside a card, a section draws
// flat rather than as a card of its own.
export type Context = {
    values: Record<string, unknown>;
    urls: Record<string, string>;
    lazyEntries: Record<string, EntryStates>;
    columns: PerSize<number>;
    nested?: boolean;
};
