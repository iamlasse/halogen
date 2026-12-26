import type { ResourceRecord } from '@halogenhq/core';
import type { VNode } from 'vue';

// A cell that the user may not change has no `write`.
export type ColumnCellProps<C> = { column: C; value: unknown; record: ResourceRecord };

// Wraps a text cell's value, which its description and buttons stay out of, and any other cell whole.
export type RowLinkWrapper = (content: VNode) => VNode;
