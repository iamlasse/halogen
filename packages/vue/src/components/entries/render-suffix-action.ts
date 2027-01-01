import type { EntryAction } from '@halogenhq/core';
import type { VNode } from 'vue';

// Only a record's View page runs a suffix action.
export type RenderSuffixAction = (action: EntryAction) => VNode | null;
