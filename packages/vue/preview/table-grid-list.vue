<script setup lang="ts">
import { listUrl, recordUrl, type Resource, type ResourceRecord } from '@halogenhq/core';
import { createSelection, type Selection } from '@halogenhq/core/table';
import { computed, provide, ref, toRef } from 'vue';
import RowMenuItems from '@/components/actions/row-menu-items.vue';
import SharedMenus from '@/components/actions/shared-menus.vue';
import DataTableEmpty from '@/components/table/data-table-empty.vue';
import DataTableGrid from '@/components/table/data-table-grid.vue';
import { ROWS } from '@/components/table/data-table-cells';
import type { FooterSummaries } from '@/components/table/data-table-summary';
import { SUMMARIES } from '@/components/table/late-props';
import { useListTable } from '@/components/table/use-list-table';
import { useRowExpansion } from '@/components/table/use-row-expansion';
import { useRowTarget } from '@/components/table/use-row-target';
import { useRowsContext } from '@/components/table/use-rows-context';
import { useTableLayout } from '@/components/table/use-table-layout';
import { useActionRunner } from '@/lib/use-action-runner';
import { useIsBelow } from '@/lib/use-breakpoint';
import { usePanel } from '@/lib/panel-context';
import { listProps } from './frame-scene';

// One list over one scene of the corpus, wired as the table wires a plain list: where a row leads, what it expands to,
// the layout a viewer keeps, the table over TanStack, the selection, and what the rows share. No toolbar, pager or
// empty state: those are the table's own slices. The grid is the part this walks.
const {
    name,
    resource,
    records: given,
    props: scene,
} = defineProps<{
    name: string;
    resource: Resource;
    records: ResourceRecord[];
    props?: Record<string, unknown>;
}>();

const panel = usePanel();
// The list's element, which the shortcuts of its rows look for the focus in.
const listElement = ref<HTMLElement | null>(null);
const narrow = useIsBelow('sm');

// Every ability and every action is allowed, as the frame's page hands them out.
const {
    can,
    recordActions,
    bulkActions,
    paginator: records,
    query: first,
    toolbarStates,
} = listProps({
    resource,
    records: given,
    props: scene as never,
});
const listBase = listUrl(panel.value.path, resource);
const base = `${panel.value.path}/${resource.slug}`;

const query = ref(first);
// A search or a filter narrows the list, so records may exist but not match.
const narrowed = computed(
    () =>
        !!query.value.search ||
        Object.keys(query.value.searchColumns).length > 0 ||
        Object.keys(query.value.filters).length > 0,
);

const expansion = useRowExpansion({ resource, base: listBase, embedded: false });
const rules = useRowTarget(() => ({
    resource,
    records,
    can,
    recordUrls: {},
    recordActions,
    bulkActions,
    base,
    panelPath: panel.value.path,
    embedded: false,
    expands: expansion.expands,
}));
const layout = useTableLayout({ resource, base: listBase, narrow, expands: expansion.expands });

// The sort goes where a list's does: into its query, which this list keeps by its own hand (the list session reads the
// parameter back with core's `sortLevels`, which its own test round-trips).
const sortBy = (sort: string | undefined) =>
    (query.value = {
        ...query.value,
        sort: (sort ?? '')
            .split(',')
            .filter(Boolean)
            .map((level) => ({
                name: level.replace(/^-/, ''),
                descending: level.startsWith('-'),
            })),
    });
const list = useListTable({
    resource,
    records,
    query,
    groups: scene?.groups as never,
    infinite: false,
    rules,
    expands: expansion.expands,
    layout: layout.layout,
    setLayout: layout.setLayout,
    columnPinning: layout.columnPinning,
    reordering: false,
    showsActions: true,
    sortBy,
});
const selection: Selection = createSelection({
    rows: list.rows.value.filter((row) => rules.value.isSelectable(row.original)).map((row) => row.id),
    versions: {},
    query: query.value,
});
const runner = useActionRunner({
    slug: resource.slug,
    resourceUrl: base,
    deepLinks: resource.table.recordActions,
    uploads: { resource: resource.slug },
});
const { rows, stateOf } = useRowsContext(() => ({
    list: listElement,
    resource,
    records,
    recordActions,
    recordVersions: {},
    base,
    listBase,
    panelPath: panel.value.path,
    runner,
    selection,
    shownRows: list.shownRows.value,
    linkColumns: layout.linkColumns.value,
    title: layout.title.value,
    cards: false,
    infinite: false,
    rules,
    expansion,
    hasRowHooks: false,
    reordering: false,
    onPreview: () => {},
}));
// The table hands the grid what its rows share.
provide(ROWS, rows);
const menus = computed(() => rows.menus);
const rowOf = (key: string) => list.shownRows.value.find((row) => row.id === key);
provide(
    SUMMARIES,
    toRef(
        scene?.pageSummaries || scene?.allSummaries
            ? ref({ page: scene.pageSummaries, all: scene.allSummaries } as unknown as FooterSummaries)
            : ref<FooterSummaries | undefined>(undefined),
    ),
);
</script>

<template>
    <section :data-scene="name" class="min-w-0">
        <p class="mb-2 text-xs text-muted-foreground">{{ name }}</p>
        <SharedMenus :groups="menus">
            <div ref="listElement" data-halogen-table="" class="@container">
                <DataTableGrid
                    :table="list.table"
                    :resource="resource"
                    :layout="layout.layout.value"
                    :schema-columns="layout.schemaColumns.value"
                    :runs="list.runs.value"
                    :multi-sort="list.sorting.value.length > 0"
                    :loading="false"
                    :table-ref="layout.tableElement"
                    :state-of="stateOf"
                    :row-indexes="list.rowIndexes.value"
                    :group-props="list.groupProps"
                    :is-collapsed="list.isCollapsed"
                >
                    <template #empty>
                        <DataTableEmpty
                            :resource="resource"
                            :narrowed="narrowed"
                            :create-url="`${base}/create`"
                            :header-actions="resource.table.headerActions"
                            :states="toolbarStates"
                            :on-reset="() => {}"
                        />
                    </template>
                </DataTableGrid>
            </div>
            <template #items="{ group, target }">
                <RowMenuItems
                    v-if="rowOf(target.row)"
                    :group="group"
                    :trigger="target.trigger"
                    :items="resource.table.recordActions"
                    :states="recordActions[target.row] ?? {}"
                    :resource="resource"
                    :record="rowOf(target.row)!.original"
                    :record-url="recordUrl(base, resource, rowOf(target.row)!.original)"
                    :runner="runner"
                />
            </template>
        </SharedMenus>
    </section>
</template>
