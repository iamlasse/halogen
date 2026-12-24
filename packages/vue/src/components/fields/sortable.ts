import { sortable } from '@halogenhq/core/sortable';
import { createParts } from '@ui-sdk/vue/primitive';

// Core's `sortable` primitive's parts: the list's root, its items, and each one's handle.
export const parts = createParts(sortable, { root: 'div', item: 'div', handle: 'button' });
