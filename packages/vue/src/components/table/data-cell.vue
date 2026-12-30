<script setup lang="ts">
import { cellState, type Column, type ResourceRecord } from '@halogenhq/core';
import { isEditableColumn } from '@halogenhq/core/table';
import { computed, createTextVNode, h, type VNode } from 'vue';
import type { SelectedRecords } from '@/components/actions/record-actions';
import ColumnCell from '@/components/columns/column-cell.vue';
import type { RowLinkWrapper } from '@/components/columns/column-cell';
import { useRow, useRows } from '@/components/table/data-table-cells';
import { recordLinkColumn, TITLE_ALIGNMENTS, withoutClick } from '@/components/table/data-table-cells';
import { cn } from '@/lib/cn';
import CellLink from './cell-link.vue';
import RowLink from './row-link.vue';
import WithSelected from './with-selected.vue';

// A schema column's cell. A column's own action puts a button around its value, which waits for a selection where the
// action reads one; a cell's own URL, or the row's link, puts a link around the value alone.
const { column, value, truncate } = defineProps<{
    column: Column;
    value: unknown;
    truncate?: boolean;
}>();

const rows = useRows();
const row = useRow();

const action = computed(() => ('action' in column && typeof column.action === 'string' ? column.action : undefined));

const valueCell = (selected?: SelectedRecords, actionName?: string): VNode => {
    const { record, target } = row;
    const chosen = actionName ? rows.columnAction(row, actionName, selected) : null;
    const url = rows.withoutLinks ? undefined : cellState(record, column.name)?.url;
    const wrap: RowLinkWrapper | undefined = url
        ? (content) =>
              h(
                  CellLink,
                  { url, newTab: 'openUrlInNewTab' in column && column.openUrlInNewTab === true },
                  { default: () => content },
              )
        : chosen
          ? (content) =>
                h(
                    'button',
                    {
                        type: 'button',
                        class: 'cursor-pointer rounded-sm text-start hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        onClick: (event: MouseEvent) => chosen.run(event.currentTarget as HTMLElement),
                    },
                    [content, h('span', { class: 'sr-only' }, createTextVNode(`: ${chosen.label}`))],
                )
          : target && column.name === recordLinkColumn(rows.linkColumns, record)
            ? (content) =>
                  h(
                      RowLink,
                      { target, focusable: rows.focusableLinks, newTab: rows.newTab },
                      { default: () => content },
                  )
            : undefined;
    const editable = isEditableColumn(column);
    const title = column.name === rows.title;
    // A cell with its own button can't hold a link, nor can one the user may change.
    const ownClick = withoutClick(column) || editable || !!url;
    const cell = h(ColumnCell, {
        column,
        value,
        record,
        link: wrap,
        edit: editable ? rows.edit(row, column) : null,
        truncate: truncate || title,
    });
    const kept = ownClick ? h('div', { 'data-without-click': '' }, [cell]) : cell;
    if (!title) return kept;
    // The title's width keeps to the side of the cell that the column aligns its content to, as its header does, and
    // its text cuts itself with an ellipsis, which a box around its lines can't draw. The padding holds the outline of
    // a link in it. Its measure is what it asks of the table, and it fills the share that the table then gives its
    // column: a percentage's minimum counts for nothing as a table sizes its columns.
    return h(
        'div',
        {
            class: cn(
                '-my-1 max-w-50 min-w-full overflow-hidden p-1 @xl:max-w-72 @3xl:max-w-82',
                TITLE_ALIGNMENTS[column.alignment ?? 'start'],
            ),
        },
        [kept],
    );
};

// Drawn afresh on each render.
const draw = (): VNode => {
    const name = action.value;
    if (!name) return valueCell();
    if (!rows.readsSelection(name)) return valueCell(undefined, name);
    return h(WithSelected, null, {
        default: ({ isEmpty, keys }: { isEmpty: boolean; keys: () => string[] }) => valueCell({ isEmpty, keys }, name),
    });
};
</script>

<template>
    <component :is="draw()" />
</template>
