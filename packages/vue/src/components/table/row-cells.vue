<script setup lang="ts">
import type { ResourceRecord } from '@halogenhq/core';
import { FlexRender, type Row } from '@tanstack/vue-table';
import { computed, h, provide, type VNode } from 'vue';
import { ROW } from '@/components/table/data-table-cells';
import { type RowState } from '@/components/table/data-table-cells';
import { cellStyles, GRID, type CellLayout } from '@/components/table/data-table-grid';
import Fixed from '@/components/table/fixed.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import { cn } from '@/lib/cn';
import { followed } from '@/lib/followed';
import type { ListFeatures } from '@/lib/table-features';

// A record's cells, each in its column's place: aligned, sized, and pinned where it stays in view. They read the
// row's state through the row's context.
const { row, state, cellLayout, tint } = defineProps<{
    row: Row<ListFeatures, ResourceRecord>;
    state: RowState;
    cellLayout: CellLayout;
    // The row's, which its pinned cells keep over the registry's hover.
    tint: string | undefined;
}>();

provide(ROW, followed(computed(() => state)));

// Drawn afresh on each render: a node kept from an earlier one cannot mount again.
const drawCells = (): VNode[] => {
    const { cellStyle, pinnedProps, pinnedClassName, cellClassName, fixedWidth } = cellStyles(cellLayout);
    return row.getVisibleCells().map((cell) => {
        const column = cellLayout.schemaColumns.get(cell.column.id);
        const width = column ? fixedWidth(cell.column) : undefined;
        return h(
            TableCell,
            {
                key: cell.id,
                'data-column': column ? cell.column.id : undefined,
                'data-halogen-table-cell': column ? cell.column.id : '',
                'data-align': column?.alignment ?? undefined,
                'data-fluid': column && width === undefined && !column.width ? '' : undefined,
                ...pinnedProps(cell.column),
                class: cn(
                    'group/cell',
                    cellClassName(cell.column),
                    pinnedClassName(cell.column, 'z-1', cn(GRID.PINNED_CELL, tint)),
                ),
                style: cellStyle(cell.column),
            },
            [h(Fixed, { width }, [h(FlexRender, { cell })])],
        );
    });
};
</script>

<template>
    <component v-for="cell in drawCells()" :key="cell.key" :is="cell" />
</template>
