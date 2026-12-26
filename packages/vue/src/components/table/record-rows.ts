import { rows } from '@halogenhq/core/rows';
import { createParts } from '@ui-sdk/vue/primitive';

// Core's `rows` primitive's parts: the table's body and its rows, which the keyboard moves along.
export const rowParts = createParts(rows, { root: 'tbody', row: 'tr' });
