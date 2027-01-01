import type { Component, EntryStates } from '@halogenhq/core';
import type { PerSize } from '@halogenhq/core/grid';
import type { VNode } from 'vue';

// The infolist renderer's own: it draws the components of a repeatable entry's item with the item's states, and a
// grid that `fits` its content sizes a table's cell.
export type RenderSchema = (
    components: Component[],
    columns: PerSize<number>,
    states: EntryStates,
    fits?: boolean,
) => VNode | VNode[];
