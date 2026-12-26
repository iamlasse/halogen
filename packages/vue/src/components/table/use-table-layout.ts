import {
    orderedColumns,
    readLayout,
    userStorageKey,
    writeJson,
    type Resource,
    type TableLayout,
} from '@halogenhq/core';
import { computed, ref, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { ACTIONS, EXPAND, rowLinkColumns, SELECT } from '@/components/table/data-table-cells';
import { useAuth, usePanel } from '@/lib/panel-context';

export type Options = {
    resource: Resource;
    base: string;
    // An embedded table's namespace, which keeps its layout apart from its resource's list.
    namespace?: string;
    narrow: MaybeRefOrGetter<boolean>;
    expands: MaybeRefOrGetter<boolean>;
};

// The viewer's layout of a list's table, which the browser keeps per user, panel and resource (D22), over the table's
// own, with its density; and the columns it shows, which one holds each row's link and which stay in view as the others
// scroll sideways.
export function useTableLayout({ resource, base, namespace, narrow, expands }: Options) {
    const panel = usePanel();
    const auth = useAuth();
    const layoutKey = computed(() =>
        userStorageKey(
            'layout',
            { auth: auth.value, panel: panel.value },
            `${base}${namespace ? `:${namespace}` : ''}`,
        ),
    );
    const layout = ref(readLayout(layoutKey.value, resource.table.columns, resource.table.density ?? undefined));
    // What the viewer changes is kept as it changes.
    watch([layoutKey, layout], () => writeJson(layoutKey.value, layout.value), { immediate: true });

    const schemaColumns = computed(() => new Map(resource.table.columns.map((column) => [column.name, column])));
    const shownColumns = computed(() =>
        orderedColumns(
            layout.value,
            resource.table.columns.map((column) => column.name),
        ).flatMap((name) =>
            layout.value.columnVisibility[name] === false ? [] : (schemaColumns.value.get(name) ?? []),
        ),
    );
    const linkColumns = computed(() => rowLinkColumns(shownColumns.value, resource.recordTitleAttribute));
    // The selection, the row's title and its actions stay in view as the other columns scroll sideways, as do the
    // columns that the viewer pins, after the selection. On a phone, the title would take the width that the rest
    // scrolls through, so it scrolls with them. The title is the record's title column where the table shows it, which
    // keeps its place though another column holds the row's link, as a copyable title does.
    const titleColumn = computed(
        () =>
            shownColumns.value.find((column) => column.name === resource.recordTitleAttribute)?.name ??
            linkColumns.value[0],
    );
    const title = computed(() =>
        !toValue(narrow) && titleColumn.value && !layout.value.pinned.includes(titleColumn.value)
            ? titleColumn.value
            : undefined,
    );
    const actionsPosition = resource.table.recordActionsPosition ?? 'afterColumns';
    const columnPinning = computed(() => {
        const toggle = toValue(expands) ? [EXPAND] : [];
        const lead = {
            afterColumns: [SELECT, ...toggle],
            beforeColumns: [SELECT, ...toggle, ACTIONS],
            beforeCells: [ACTIONS, SELECT, ...toggle],
        };
        return {
            start: [...lead[actionsPosition], ...layout.value.pinned, ...(title.value ? [title.value] : [])],
            end: actionsPosition === 'afterColumns' ? [ACTIONS] : [],
        };
    });

    // The list's table, whose pinned columns keep the width they render at.
    const tableElement = shallowRef<HTMLTableElement | null>(null);
    const widthOf = (id: string) =>
        tableElement.value?.querySelector<HTMLElement>(`th[data-column="${CSS.escape(id)}"]`)?.offsetWidth;

    const setLayout = (next: TableLayout) => (layout.value = next);

    return { layout, setLayout, schemaColumns, shownColumns, linkColumns, title, columnPinning, tableElement, widthOf };
}
