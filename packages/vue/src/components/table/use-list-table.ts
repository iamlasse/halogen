import {
    MAX_COLUMN_WIDTH,
    MIN_COLUMN_WIDTH,
    type RecordGroup,
    type Records,
    type Resource,
    type ResourceRecord,
    type TableLayout,
    type TableQuery,
} from '@halogenhq/core';
import {
    groupId,
    groupRows,
    groupTitle,
    type GroupedRows,
    joinGroups,
    MAX_SORT_LEVELS,
    shownRecords,
    sortParam,
} from '@halogenhq/core/table';
import { createColumnHelper, functionalUpdate, useTable, type Row, type SortingState } from '@tanstack/vue-table';
import { computed, h, ref, toValue, watch, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';
import ActionsCell from '@/components/table/actions-cell.vue';
import DataCell from '@/components/table/data-cell.vue';
import ExpandCell from '@/components/table/expand-cell.vue';
import SelectPageCheckbox from '@/components/table/select-page-checkbox.vue';
import SelectRowCheckbox from '@/components/table/select-row-checkbox.vue';
import type { RowRules } from '@/components/table/use-row-target';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';
import { listFeatures, type ClientTable, type ListFeatures } from '@/lib/table-features';

export const helper = createColumnHelper<ListFeatures, ResourceRecord>();

const NO_CLIENT = { options: {}, state: {} };

// The rest of a long page follows in a frame of its own, after the first paint.
const EAGER_ROWS = 20;

export type ListTable = ReturnType<typeof useListTable>['table'];

export type Runs = GroupedRows<Row<ListFeatures, ResourceRecord>>[];

type Options = {
    resource: Resource;
    records: MaybeRefOrGetter<Records>;
    query: MaybeRefOrGetter<TableQuery>;
    groups?: MaybeRefOrGetter<RecordGroup[] | null>;
    client?: ClientTable;
    infinite: boolean;
    rules: ComputedRef<RowRules>;
    expands: MaybeRefOrGetter<boolean>;
    layout: Ref<TableLayout>;
    setLayout: (next: TableLayout) => void;
    columnPinning: ComputedRef<{ start: string[]; end: string[] }>;
    // The rows set their selection, expansion and actions aside while they move.
    reordering: MaybeRefOrGetter<boolean>;
    // The actions' column stays out while no row of the page has anything to put in it.
    showsActions: MaybeRefOrGetter<boolean>;
    sortBy: (sort: string | undefined) => void;
};

// A list's TanStack table over the server's records, whose server sorts, searches and pages them, and its rows as the
// page shows them: under their groups, a collapsed group's hidden.
export function useListTable({
    resource,
    records,
    query,
    groups,
    client,
    infinite,
    rules,
    expands,
    layout,
    setLayout,
    columnPinning,
    reordering,
    showsActions,
    sortBy,
}: Options) {
    const t = useTranslator();
    const panel = usePanel();
    const selectable = computed(() => rules.value.selectable);

    // The column definitions change with the schema alone: what a cell needs of its record besides its value, its link
    // and actions, it reads from the row's context, so a visit renders the rows it changed without rebuilding the
    // columns. Drawn afresh wherever a column draws, as a node must be.
    const columns = computed(() =>
        helper.columns([
            ...(selectable.value
                ? [
                      helper.display({
                          id: 'select',
                          size: 40,
                          enableHiding: false,
                          header: () => h(SelectPageCheckbox),
                          cell: () => h(SelectRowCheckbox),
                      }),
                  ]
                : []),
            ...(toValue(expands)
                ? [
                      helper.display({
                          id: 'expand',
                          size: 40,
                          enableHiding: false,
                          header: () => h('span', { class: 'sr-only' }, t('table.expand.label')),
                          cell: () => h(ExpandCell),
                      }),
                  ]
                : []),
            ...resource.table.columns.map((column) =>
                helper.accessor((row) => row[column.name], {
                    id: column.name,
                    header: column.label,
                    enableSorting: column.sortable,
                    enableHiding: column.toggleable,
                    minSize: MIN_COLUMN_WIDTH,
                    maxSize: MAX_COLUMN_WIDTH,
                    cell: (info) => h(DataCell, { column, value: info.getValue() }),
                }),
            ),
            helper.display({
                id: 'actions',
                header: () => h('span', { class: 'sr-only' }, t('table.actions.label')),
                enableHiding: false,
                cell: () => h(ActionsCell),
            }),
        ]),
    );

    // TanStack compares a slice of its state by identity.
    const sorting = computed<SortingState>(() =>
        toValue(query).sort.map((level) => ({ id: level.name, desc: level.descending })),
    );
    const columnVisibility = computed(() => ({
        ...layout.value.columnVisibility,
        ...(toValue(reordering) && { select: false, expand: false }),
        ...((toValue(reordering) || !toValue(showsActions)) && { actions: false }),
    }));
    // A client-side table's options and state of the features that only it loads, which every list's types leave out.
    const clientOnly = computed(() => client?.table(resource.table.columns, toValue(query)) ?? NO_CLIENT);

    const table = useTable<ListFeatures, ResourceRecord>({
        ...clientOnly.value.options,
        features: client?.features ?? listFeatures,
        columns: live(columns),
        data: live(computed(() => toValue(records).data)),
        getRowId: (row) => rules.value.key(row),
        manualSorting: !client,
        // A shift-click on a header adds its column to the sort, as the next level.
        enableMultiSort: true,
        maxMultiSortColCount: MAX_SORT_LEVELS,
        // With a default sort, a list the user stops sorting is sorted by default again, so the toggle only flips the
        // direction.
        enableSortingRemoval: !resource.table.defaultSort,
        state: live(
            computed(() => ({
                sorting: sorting.value,
                columnVisibility: columnVisibility.value,
                columnOrder: layout.value.columnOrder,
                columnPinning: columnPinning.value,
                columnSizing: layout.value.columnSizing,
                ...clientOnly.value.state,
            })),
        ),
        onSortingChange: (updater) => {
            const next = functionalUpdate(updater, sorting.value);
            sortBy(sortParam(next.map((level) => ({ name: level.id, descending: level.desc }))));
        },
        onColumnVisibilityChange: (updater) =>
            setLayout({
                ...layout.value,
                columnVisibility: functionalUpdate(updater, layout.value.columnVisibility),
            }),
        onColumnSizingChange: (updater) =>
            setLayout({ ...layout.value, columnSizing: functionalUpdate(updater, layout.value.columnSizing) }),
    });

    const rows = computed(() => table.getRowModel().rows);
    // A long page shows its first rows at once, and the rest in a frame of their own that doesn't hold the first paint.
    const eager = ref(false);
    watch(
        rows,
        () => {
            if (rows.value.length <= EAGER_ROWS) return;
            eager.value = true;
            requestAnimationFrame(() => (eager.value = false));
        },
        { immediate: true },
    );
    // A client-side table's pages count the records that its search in the browser leaves, which its rows are.
    const paged = computed(() =>
        client
            ? shownRecords(
                  toValue(records),
                  rows.value.map((row) => row.original),
              )
            : toValue(records),
    );
    const collapsed = ref<Record<string, boolean>>({});
    const runs = computed<Runs>(() =>
        groupRows(
            eager.value ? rows.value.slice(0, EAGER_ROWS) : rows.value,
            toValue(query).group ? (infinite ? joinGroups(toValue(groups)) : toValue(groups)) : null,
        ),
    );
    const isCollapsed = (group: RecordGroup | null) => !!group && !!collapsed.value[groupId(group)];
    const shownRows = computed(() =>
        runs.value.flatMap((run) => (run.group && collapsed.value[groupId(run.group)] ? [] : run.rows)),
    );
    const rowIndexes = computed(() => new Map(shownRows.value.map((row, index) => [row.id, index])));
    const groupSpec = computed(() =>
        (resource.table.groups ?? []).find((group) => group.name === toValue(query).group?.name),
    );
    const groupProps = (group: RecordGroup) => ({
        title: groupTitle(group, groupSpec.value, t, panel.value.formattingLocale),
        collapsible: !!groupSpec.value?.collapsible,
        collapsed: isCollapsed(group),
        onToggle: () => (collapsed.value = { ...collapsed.value, [groupId(group)]: !collapsed.value[groupId(group)] }),
    });

    return {
        table,
        sorting,
        rows,
        paged,
        runs,
        shownRows,
        rowIndexes,
        isCollapsed,
        groupProps,
    };
}

// The adapter's option types name writable refs, and it unwraps a computed the same way: this says so to the checker.
function live<T>(source: ComputedRef<T>): Ref<T> {
    return source as unknown as Ref<T>;
}
