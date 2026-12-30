<script setup lang="ts">
import type { Column, ColumnGroup, ColumnSummaries, RecordGroup, Resource, TableLayout } from '@halogenhq/core';
import { groupId, summarizers } from '@halogenhq/core/table';
import { FlexRender, type Header } from '@tanstack/vue-table';
import {
    computed,
    defineAsyncComponent,
    Fragment,
    h,
    inject,
    ref,
    shallowRef,
    useId,
    useSlots,
    watchPostEffect,
    type CSSProperties,
    type VNode,
} from 'vue';
import { useRows } from '@/components/table/data-table-cells';
import { SELECT } from '@/components/table/data-table-cells';
import {
    ariaSort,
    cellStyles,
    columnClassName,
    GRID,
    SELECT_CELL,
    SKELETON_ROWS,
    type CellLayout,
    type ColumnHeader,
} from '@/components/table/data-table-grid';
import type { FooterSummaries, SummaryCell } from '@/components/table/data-table-summary';
import { SUMMARIES } from '@/components/table/late-props';
import type { ListTable, Runs } from '@/components/table/use-list-table';
import type { RowStateOf } from '@/components/table/use-rows-context';
import ReorderHead from '@/components/table/reorder-head.vue';
import RecordRows from '@/components/table/record-rows.vue';
import RecordTableRow from '@/components/table/record-table-row.vue';
import RowCells from '@/components/table/row-cells.vue';
import ScrollShadow from '@/components/table/scroll-shadow.vue';
import SortIcon from '@/components/table/sort-icon.vue';
import Fixed from '@/components/table/fixed.vue';
import Suspense from '@/components/suspense.vue';
import Button from '@/components/ui/button.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import Table from '@/components/ui/table/table.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import TableHead from '@/components/ui/table/table-head.vue';
import TableHeader from '@/components/ui/table/table-header.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import { usePinnedOffsets, useScrollEdges, useStickyHeader } from '@/lib/use-table-scrolling';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// A column's heading says more beside a tooltip. A grouped list's group rows load with the first list that has groups,
// the rows of summaries with the first list whose columns summarize their values, and the rows that move, with the drag
// and drop, once the user turns reordering on.
// Each is typed as the component it loads, so that its props and slots are known before it has.
const HeaderTooltip = defineAsyncComponent<typeof import('./data-table-header-tooltip.vue')>(
    () => import('./data-table-header-tooltip.vue'),
);
const DataTableGroupRow = defineAsyncComponent<typeof import('./data-table-group-row.vue')>(
    () => import('./data-table-group-row.vue'),
);
const DataTableSummaryRow = defineAsyncComponent<typeof import('./data-table-summary-row.vue')>(
    () => import('./data-table-summary-row.vue'),
);
const DataTableSummary = defineAsyncComponent<typeof import('./data-table-summary.vue')>(
    () => import('./data-table-summary.vue'),
);
const DataTableReorder = defineAsyncComponent<typeof import('./data-table-reorder.vue')>(
    () => import('./data-table-reorder.vue'),
);
const SortableInstructions = defineAsyncComponent<typeof import('@/components/fields/sortable-instructions.vue')>(
    () => import('@/components/fields/sortable-instructions.vue'),
);

// The list's table: a heading for each column, a row for each record under its group, the summaries, and the empty
// state where there are none.
const {
    table,
    resource,
    layout,
    schemaColumns,
    runs,
    multiSort,
    loading,
    tableRef,
    stateOf,
    rowIndexes,
    groupProps,
    isCollapsed,
    reordering,
} = defineProps<{
    table: ListTable;
    resource: Resource;
    layout: TableLayout;
    schemaColumns: Map<string, Column>;
    runs: Runs;
    // The headers number each level of a sort by more than one, whose first shows with its sort button.
    multiSort: boolean;
    loading: boolean;
    // The list's table, whose pinned columns keep the width they render at.
    tableRef: { value: HTMLTableElement | null };
    stateOf: RowStateOf;
    // The place of each shown row by row id, which the keyboard moves along.
    rowIndexes: Map<string, number>;
    groupProps: (group: RecordGroup) => {
        title: string;
        collapsible: boolean;
        collapsed: boolean;
        onToggle: () => void;
    };
    isCollapsed: (group: RecordGroup | null) => boolean;
    // Where the rows send their order as they move: `{panel}/{resource}`.
    reordering?: { base: string };
}>();

type GroupProps = { title: string; collapsible: boolean; collapsed: boolean; onToggle: () => void };
type GroupSpan = { header: ColumnHeader; group: ColumnGroup | undefined; columns: number };

const slots = useSlots();
const t = useTranslator();
const rows = useRows();
// What a list's page brings after its rows; `undefined` until it brings any.
const summaries = inject(SUMMARIES, ref<FooterSummaries | null | undefined>(undefined));
const instructions = useId();
// Carries the density and the shadows of the columns that scroll.
const frame = ref<HTMLElement | null>(null);
const head = shallowRef<HTMLTableSectionElement | null>(null);
// A template ref on a component holds the component, not its element.
const setHead = (element: unknown) =>
    (head.value = ((element as { $el?: HTMLElement } | null)?.$el ??
        element ??
        null) as HTMLTableSectionElement | null);

const columns = computed(() => table.getVisibleLeafColumns());
// A vue table keeps its state in atoms, read with `get()` where a computed follows them; it has no `state` of its own,
// as a react table has.
const columnPinning = computed(() => table.atoms.columnPinning.get());
const rowCount = computed(() => table.getRowModel().rows.length);

// The registry's table is drawn by its wrapper, so the list's table is found in the frame once it shows.
watchPostEffect(() => {
    tableRef.value = frame.value?.querySelector('table') ?? null;
});
useStickyHeader(() => tableRef.value, head);
useScrollEdges(frame, () => tableRef.value);
usePinnedOffsets(() => tableRef.value, JSON.stringify(columnPinning.value));

const startEdge = computed(() => table.getStartVisibleLeafColumns().at(-1)?.id);
const endEdge = computed(() => table.getEndVisibleLeafColumns()[0]?.id);
const cellLayout = computed<CellLayout>(() => ({
    schemaColumns,
    columns: columns.value,
    columnPinning: columnPinning.value,
    columnSizing: layout.columnSizing,
    startEdge: startEdge.value,
    endEdge: endEdge.value,
}));
const styles = computed(() => cellStyles(cellLayout.value));

// A row of summaries keeps each column's alignment and pinned place, on the footer's surface.
const summaryCells = computed<SummaryCell[]>(() =>
    columns.value.map((column) => ({
        id: column.id,
        props: {
            ...styles.value.pinnedProps(column),
            class: cn(styles.value.cellClassName(column), styles.value.pinnedClassName(column, 'z-1', 'bg-card')),
            style: styles.value.cellStyle(column),
        },
    })),
);
// A summary row with no column of its own in view would show its heading alone.
const summarizes = computed(() =>
    summaryCells.value.some((cell) => summarizers(schemaColumns.get(cell.id)).length > 0),
);
const groupSummaries = (group: RecordGroup | null): VNode | null =>
    summarizes.value && group?.summaries && Object.keys(group.summaries).length > 0 && !isCollapsed(group)
        ? h(Suspense, null, {
              default: () =>
                  h(DataTableSummaryRow, {
                      cells: summaryCells.value,
                      schemaColumns,
                      heading: groupProps(group).title,
                      values: group.summaries as ColumnSummaries,
                  }),
          })
        : null;

const headCell = (header: ColumnHeader, rowSpan?: number): VNode => {
    const column = schemaColumns.get(header.column.id);
    const sorted = header.column.getIsSorted();
    // The button's padding is the cell's, and its margin takes it back, so its label lines up with the cells below and
    // the button keeps to its own cell. An end-aligned label ends the button, its arrows before it, so it lines up with
    // the values' end whether the arrows show or not.
    const content: VNode | null = header.isPlaceholder
        ? null
        : header.column.getCanSort()
          ? h(
                Button,
                {
                    variant: 'ghost',
                    size: 'sm',
                    class: cn(
                        'px-2 text-sm',
                        column?.alignment === 'end' ? '-me-2 flex-row-reverse' : '-ms-2',
                        sorted && 'text-foreground',
                    ),
                    onClick: header.column.getToggleSortingHandler(),
                },
                [
                    h(FlexRender, { header }),
                    h(SortIcon, { direction: sorted }),
                    // For the eye: ARIA gives `aria-sort` to the first level's header alone.
                    ...(multiSort && sorted
                        ? [
                              h(
                                  'span',
                                  { 'aria-hidden': 'true', class: 'text-xs text-muted-foreground tabular-nums' },
                                  String(header.column.getSortIndex() + 1),
                              ),
                          ]
                        : []),
                ],
            )
          : h(FlexRender, { header });
    return h(
        TableHead,
        {
            key: header.id,
            rowspan: rowSpan,
            'data-column': column ? header.column.id : undefined,
            ...styles.value.pinnedProps(header.column),
            class: cn(
                'text-muted-foreground',
                header.column.id === SELECT ? SELECT_CELL : columnClassName(column),
                column?.wrapHeader && 'whitespace-normal',
                styles.value.pinnedClassName(header.column, 'z-4', 'bg-card'),
            ),
            style: styles.value.cellStyle(header.column) as CSSProperties,
            'aria-sort': header.column.getCanSort()
                ? ariaSort(header.column.getSortIndex() === 0 && sorted)
                : undefined,
        },
        [
            h(Fixed, { width: column && styles.value.fixedWidth(header.column) }, [
                content,
                column?.headerTooltip
                    ? h(Suspense, null, { default: () => h(HeaderTooltip, { text: column.headerTooltip }) })
                    : null,
            ]),
        ],
    );
};

// The heading over each group of columns spans its columns that show side by side, above their own headers, and a
// column outside a group heads both rows, so that no empty band runs over the columns that no group holds.
const columnGroups = computed(
    () =>
        new Map(
            (resource.table.columnGroups ?? []).flatMap((group) => group.columns.map((name) => [name, group] as const)),
        ),
);
const groupSpans = computed<GroupSpan[]>(() => {
    const spans: GroupSpan[] = [];
    for (const header of columnGroups.value.size > 0 ? (table.getHeaderGroups()[0]?.headers ?? []) : []) {
        const group = columnGroups.value.get(header.column.id);
        const last = spans.at(-1);
        if (group && last?.group === group) last.columns += 1;
        else spans.push({ header, group, columns: 1 });
    }
    return spans;
});
const grouped = computed(() => groupSpans.value.some((span) => span.group));
const headerGroups = computed(() => table.getHeaderGroups());

// While a visit loads the first records, bars hold the rows' places.
const skeletonRows = (count: number): VNode[] =>
    Array.from({ length: count }, (_, row) =>
        h(
            TableRow,
            { key: row, 'aria-hidden': row > 0 ? 'true' : undefined, class: 'hover:bg-transparent' },
            Array.from({ length: columns.value.length }, (_, column) =>
                h(TableCell, { key: column }, [
                    h(Skeleton, { class: 'h-4 w-full max-w-48' }),
                    row === 0 && column === 0
                        ? h('span', { class: 'sr-only' }, t('table.loading', { label: resource.pluralModelLabel }))
                        : null,
                ]),
            ),
        ),
    );

// While a visit loads the next records, the rows stay, dimmed, rather than jump to placeholders.
const recordRows = (): VNode => {
    const body: VNode[] = rowCount.value
        ? runs.map((run, runIndex) => {
              const group = run.group;
              const groupRow = (): VNode | null => {
                  // Only a grouped run has a heading to name.
                  if (!group) return null;
                  const shown = groupProps(group);
                  return h(
                      Suspense,
                      { key: 'group' },
                      {
                          fallback: () =>
                              h(TableRow, { class: 'hover:bg-transparent' }, [
                                  h(TableCell, { colspan: columns.value.length, class: 'h-10 bg-inset' }, shown.title),
                              ]),
                          default: () => h(DataTableGroupRow, { columns: columns.value.length, ...shown }),
                      },
                  );
              };
              return h(Fragment, { key: group ? groupId(group) : `rows-${runIndex}` }, [
                  groupRow(),
                  ...(!isCollapsed(group)
                      ? run.rows.map((row) =>
                            h(RecordTableRow, {
                                key: row.id,
                                row,
                                state: stateOf(row),
                                index: rowIndexes.get(row.id) ?? 0,
                                cellLayout: cellLayout.value,
                            }),
                        )
                      : []),
                  groupSummaries(group),
              ]);
          })
        : loading
          ? skeletonRows(SKELETON_ROWS)
          : [
                h(TableRow, { key: 'empty', class: 'hover:bg-transparent' }, [
                    h(
                        TableCell,
                        { colspan: columns.value.length, class: 'whitespace-normal' },
                        slots.empty ? [slots.empty()] : [],
                    ),
                ]),
            ];
    return h(
        RecordRows,
        {
            class: cn(loading && 'opacity-60 transition-opacity duration-(--duration-fast)'),
            onRowToggle: rows.selection.toggleRow,
        },
        { default: () => body },
    );
};
</script>

<template>
    <!-- Its own stacking context keeps the pinned cells and the header under the page's top bar. -->
    <div
        ref="frame"
        :data-halogen-density="layout.density"
        class="group/table @container relative isolate overflow-hidden rounded-xl border bg-card"
    >
        <ScrollShadow v-if="!startEdge" side="start" />
        <ScrollShadow v-if="!endEdge" side="end" />
        <Table :aria-busy="loading" :class="resource.table.columnBorders ? GRID.COLUMN_BORDERS : undefined">
            <!-- Named for assistive technology, and where the focus lands when no row is left to take it. -->
            <caption tabindex="-1" class="sr-only">
                {{ resource.table.heading ?? resource.navigationLabel }}
            </caption>
            <!-- Without rows, the empty state stands alone: a header of every column would only widen the table. Each
                 header cell carries the header's offset, layer and surface: WebKit stacks no table section of its own,
                 so a row's pinned or positioned cells would draw over a header that moved as one. -->
            <TableHeader
                :ref="setHead"
                data-halogen-table-header=""
                :hidden="!loading && rowCount === 0"
                :class="GRID.HEADER"
            >
                <TableRow v-if="grouped" class="hover:bg-transparent">
                    <ReorderHead v-if="reordering" :row-span="2" />
                    <template v-for="span in groupSpans" :key="span.header.id">
                        <TableHead
                            v-if="span.group"
                            :colspan="span.columns"
                            scope="colgroup"
                            :class="
                                cn(
                                    'border-b text-muted-foreground',
                                    GRID.ALIGNMENTS[span.group.alignment ?? 'center'],
                                    span.group.wrapHeader && 'whitespace-normal',
                                )
                            "
                        >
                            {{ span.group.label }}
                        </TableHead>
                        <component v-else :is="headCell(span.header, 2)" />
                    </template>
                </TableRow>
                <TableRow v-for="group in headerGroups" :key="group.id" class="hover:bg-transparent">
                    <ReorderHead v-if="reordering && !grouped" />
                    <template v-for="header in group.headers" :key="header.id">
                        <component :is="headCell(header)" v-if="!grouped || columnGroups.has(header.column.id)" />
                    </template>
                </TableRow>
            </TableHeader>
            <!-- The rows stay as they are while the code that moves them loads, on the first reorder. -->
            <Suspense v-if="reordering">
                <template #fallback><component :is="recordRows()" /></template>
                <DataTableReorder
                    :resource="resource"
                    :base="reordering.base"
                    :rows="table.getRowModel().rows"
                    :instructions="instructions"
                    :class="cn(loading && 'opacity-60 transition-opacity duration-(--duration-fast)')"
                >
                    <template #default="{ row }">
                        <RowCells
                            v-if="row"
                            :row="row"
                            :state="stateOf(row)"
                            :cell-layout="cellLayout"
                            :tint="rows.tint(row.original, rowIndexes.get(row.id) ?? 0)"
                        />
                    </template>
                </DataTableReorder>
            </Suspense>
            <component v-else :is="recordRows()" />
            <Suspense v-if="summaries && summarizes && rowCount > 0">
                <DataTableSummary
                    :cells="summaryCells"
                    :schema-columns="schemaColumns"
                    :label="resource.pluralModelLabel"
                    :summaries="summaries ?? {}"
                />
            </Suspense>
        </Table>
        <Suspense v-if="reordering">
            <SortableInstructions :id="instructions" />
        </Suspense>
    </div>
</template>
