<script setup lang="ts">
import type { ResourceRecord } from '@halogenhq/core';
import type { Row } from '@tanstack/vue-table';
import { computed, provide } from 'vue';
import { ROW, useRows } from '@/components/table/data-table-cells';
import { type RowState } from '@/components/table/data-table-cells';
import { GRID, type CellLayout } from '@/components/table/data-table-grid';
import RowCells from '@/components/table/row-cells.vue';
import RecordRow from '@/components/table/record-row.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import { cn } from '@/lib/cn';
import { followed } from '@/lib/followed';
import type { ListFeatures } from '@/lib/table-features';
import { useSnapshot } from '@/lib/use-snapshot';

// A record's row, with the cells of its record and, where it has one open, its expansion. Its cells read its state
// through the row's context. Only what shows the selection follows it.
const {
    row,
    state: shown,
    index,
    cellLayout,
} = defineProps<{
    row: Row<ListFeatures, ResourceRecord>;
    state: RowState;
    index: number;
    cellLayout: CellLayout;
}>();

const rows = useRows();
// What the row's expansion reads of the row, by name.
provide(ROW, followed(computed(() => shown)));

const tint = computed(() => rows.tint(shown.record, index));
const selected = useSnapshot(rows.selection, ({ keys }) => keys.has(shown.key));
const click = (event: MouseEvent) => rows.click(event, shown);
</script>

<template>
    <!-- At least the density's row height. Opaque over the registry row's translucent hover, so that the pinned cells
         can take it; a selected row keeps the registry's grey. -->
    <RecordRow
        :value="shown.key"
        :index="index"
        :data-record-row="shown.key"
        :data-state="selected ? 'selected' : undefined"
        data-halogen-table-row=""
        :data-halogen-state="selected ? 'selected' : 'unselected'"
        :aria-selected="shown.canSelect ? (selected ? 'true' : 'false') : undefined"
        :class="
            cn(
                'h-row group/row has-[[data-row-link]]:cursor-pointer',
                GRID.ROW_STATES,
                tint,
                shown.clicks && 'cursor-pointer',
            )
        "
        @mousedown="click"
        @mouseup="click"
        @click="click"
    >
        <RowCells :row="row" :state="shown" :cell-layout="cellLayout" :tint="tint" />
    </RecordRow>
    <TableRow v-if="shown.expanded" class="hover:bg-transparent">
        <TableCell :colspan="cellLayout.columns.length" class="p-0">
            <component :is="rows.expansion(shown)" />
        </TableCell>
    </TableRow>
</template>
