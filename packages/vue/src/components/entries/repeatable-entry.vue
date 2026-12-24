<script setup lang="ts">
import { gridColumns, type PerSize } from '@halogenhq/core/grid';
import { isObject, type Alignment, type Component, type EntryStates, type RepeatableEntry } from '@halogenhq/core';
import { computed } from 'vue';
import type { RenderSchema } from '@/components/entries/render-schema';
import GridLayout from '@/components/fields/grid.vue';
import Table from '@/components/ui/table/table.vue';
import TableBody from '@/components/ui/table/table-body.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import TableHead from '@/components/ui/table/table-head.vue';
import TableHeader from '@/components/ui/table/table-header.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import { cn } from '@/lib/cn';

const ALIGNMENTS: Record<Alignment, string> = { start: 'text-start', center: 'text-center', end: 'text-end' };

// Each item shows the entry's `children` with its values: a card of its own, or inside a card (`nested`), a row
// between hairlines, since a card never holds another. The items stack, or lie in a grid of `grid` columns, and lose
// their card or hairlines when `contained` is `false`. With `table`, the items are the rows of a table whose columns
// head the children, one cell each. Without an item it shows its `placeholder`. The infolist's renderer
// (`renderSchema`) draws each item's children, which the View page only provides.
const { component, value, renderSchema, nested } = defineProps<{
    component: RepeatableEntry;
    value: unknown;
    renderSchema: RenderSchema;
    nested?: boolean;
}>();

const items = computed(() => (Array.isArray(value) ? value.filter(isEntryStates) : []));
const contained = computed(() => component.contained !== false);
const table = computed(() => component.table ?? []);
// First and last items only mark the outside edges in a single column.
const grid = computed(() => Object.values(component.grid ?? {}).some((count) => count > 1));
const apart = computed(() => nested && contained.value && (grid.value ? 'entry-grid gap-3' : 'entry-rows gap-y-0'));

function isEntryStates(item: unknown): item is EntryStates {
    return isObject(item) && isObject(item.values);
}

// The cell's own child, whose header names it: the entry's label is only read out, and its value lies in a flex box
// that the column's alignment reaches through the entry's.
function cell(index: number, column: (typeof table.value)[number], item: EntryStates) {
    const child = component.children[index];
    if (!child) return null;
    return renderSchema(
        [
            {
                ...child,
                hiddenLabel: true,
                alignment: (('alignment' in child ? child.alignment : undefined) ?? column.alignment) as
                    | Alignment
                    | undefined,
            } as Component,
        ],
        gridColumns({}),
        item,
        true,
    );
}
</script>

<template>
    <p v-if="!items.length" class="text-sm text-muted-foreground">{{ component.placeholder ?? '—' }}</p>
    <div v-else-if="table.length" :class="cn('min-w-0 overflow-x-auto', contained && 'rounded-lg border')">
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead
                        v-for="(column, index) in table"
                        :key="index"
                        :class="
                            cn(
                                column.alignment && ALIGNMENTS[column.alignment],
                                column.wrapHeader && 'whitespace-normal',
                            )
                        "
                        :style="column.width ? { width: column.width } : undefined"
                    >
                        <span :class="cn(column.hiddenHeaderLabel && 'sr-only')">{{ column.label }}</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                <TableRow v-for="(item, row) in items" :key="row">
                    <TableCell
                        v-for="(column, index) in table"
                        :key="index"
                        :class="cn('whitespace-normal', column.alignment && ALIGNMENTS[column.alignment])"
                    >
                        <component :is="cell(index, column, item)" />
                    </TableCell>
                </TableRow>
            </TableBody>
        </Table>
    </div>
    <GridLayout v-else :columns="gridColumns(component.grid ?? {})" :class="apart || 'gap-3'">
        <div
            v-for="(item, index) in items"
            :key="index"
            :class="cn('min-w-0', contained && !nested && 'rounded-lg border p-4')"
        >
            <component :is="renderSchema(component.children, gridColumns(component.columns), item)" />
        </div>
    </GridLayout>
</template>
