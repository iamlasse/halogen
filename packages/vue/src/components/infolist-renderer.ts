import type { EntryStates } from '@halogenhq/core';
import type { PerSize } from '@halogenhq/core/grid';
import type { RenderSuffixAction } from '@/components/entries/render-suffix-action';

// The states that an infolist's items draw from: the record's values and each entry's url, the states of the lazy
// sections that have loaded, by the section's key, and the infolist's grid columns. Inside a card, a section draws
// flat rather than as a card of its own. Only a record's View page runs an entry's suffix action and a section's
// record action.
export type Context = {
    values: Record<string, unknown>;
    urls: Record<string, string>;
    lazyEntries: Record<string, EntryStates>;
    columns: PerSize<number>;
    renderSuffixAction?: RenderSuffixAction;
    renderHeaderAction?: RenderSuffixAction;
    nested?: boolean;
};
