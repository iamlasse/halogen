<script setup lang="ts">
import {
    listUrl,
    recordUrl,
    type FilterValue,
    type Resource,
    type ResourceRecord,
    type SavedViews,
    type SortLevel,
} from '@halogenhq/core';
import { createSelection, LIST_SEARCH, type Selection, shownTab } from '@halogenhq/core/table';
import { computed, onBeforeUpdate, onMounted, provide, ref, toRef } from 'vue';
import viewsFixture from './views.json';
import RowMenuItems from '@/components/actions/row-menu-items.vue';
import SharedMenus from '@/components/actions/shared-menus.vue';
import DataTableEmpty from '@/components/table/data-table-empty.vue';
import DataTablePagination from '@/components/table/data-table-pagination.vue';
import { useTranslator } from '@/lib/i18n';
import DataTableGrid from '@/components/table/data-table-grid.vue';
import ListFrame from '@/components/table/list-frame.vue';
import ListToolbar from '@/components/table/list-toolbar.vue';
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
import { useFilterLabels } from '@/lib/use-filter-labels';
import { usePanel } from '@/lib/panel-context';
import { listProps } from './frame-scene';

// One list over one scene of the corpus, wired as the table wires a plain list: where a row leads, what it expands to,
// the layout a viewer keeps, the table over TanStack, the selection, what the rows share, and the toolbar over them.
// No pager or tabs yet: those are the table's own slices.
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

const t = useTranslator();
const panel = usePanel();
// The list's element, which the shortcuts of its rows look for the focus in. A template ref on a component holds the
// component, not its element.
const listElement = ref<HTMLElement | null>(null);
const setList = (element: unknown) =>
    (listElement.value = (element as { $el?: HTMLElement } | null)?.$el ?? (element as HTMLElement | null) ?? null);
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
// The selection reads the page's rows and its query anew before each render, as a renderer sets them after its own.
const showSelection = () =>
    selection.setOptions({
        rows: list.shownRows.value.filter((row) => rules.value.isSelectable(row.original)).map((row) => row.id),
        versions: {},
        query: query.value,
    });
onMounted(showSelection);
onBeforeUpdate(showSelection);

// The toolbar's inputs write the list's query, which this list keeps by its own hand.
const searched = ref<Record<string, string>>({ [LIST_SEARCH]: first.search ?? '' });
const filterValues = computed<Record<string, FilterValue>>(() => query.value.filters);
const filterLabels = useFilterLabels(resource.table.filters, filterValues, listBase);
const filters = computed(() =>
    resource.table.filters.length > 0
        ? {
              table: resource.table,
              layout: resource.table.filtersLayout,
              values: filterValues.value,
              labels: filterLabels.value,
              optionsUrl: listBase,
          }
        : undefined,
);
const search = (searches: Record<string, string>) => {
    searched.value = searches;
    query.value = { ...query.value, search: searches[LIST_SEARCH] || null, page: 1 };
};
const group = (next: SortLevel | null) => (query.value = { ...query.value, group: next });
// A turned page goes into the list's query, as its session takes it.
const turned = ref('');
const turn = (changes: Record<string, unknown>) => {
    turned.value = JSON.stringify(changes);
    query.value = { ...query.value, ...changes };
};
const setFilters = (values: Record<string, FilterValue>) => (query.value = { ...query.value, filters: values });
const views: SavedViews = viewsFixture;
// The query's tab, or the table's default, or its first.
const tab = computed(() => shownTab(resource.table, query.value));
const setTab = (name: string) => (query.value = { ...query.value, tab: name, page: 1 });
const pageUrl = () => `${location.pathname}${location.search}`;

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
    <section :data-scene="name" :data-turned="turned" class="min-w-0">
        <p class="mb-2 text-xs text-muted-foreground">{{ name }}</p>
        <ListFrame
            :ref="setList"
            :resource="resource"
            :embedded="false"
            :saved-views="views"
            :url="pageUrl()"
            :tab="tab"
            @layout="layout.setLayout"
            @tab="setTab"
        >
            <ListToolbar
                :resource="resource"
                :base="listBase"
                :infinite="false"
                :scrolled-on="false"
                :narrow="narrow"
                :selection="selection"
                :records="records"
                :query="query"
                :runner="runner"
                :toolbar-states="toolbarStates"
                :bulk-actions="bulkActions"
                :filters="filters"
                :beside="null"
                :shown-columns="resource.table.columns"
                :layout="layout.layout.value"
                :measure="() => undefined"
                :title="layout.title.value"
                :saved-views="views"
                :url="pageUrl()"
                :searched="searched"
                @sort="sortBy"
                @group="group"
                @layout="layout.setLayout"
                @view-layout="layout.setLayout"
                @apply-view="() => {}"
                @search="search"
                @apply-filters="setFilters"
                @reset-filters="setFilters({})"
            />
            <SharedMenus :groups="menus">
                <div style="container-type: inline-size">
                    <DataTableGrid
                        :table="list.table"
                        :resource="resource"
                        :layout="layout.layout.value"
                        :schema-columns="layout.schemaColumns.value"
                        :runs="list.runs.value"
                        :multi-sort="
                            list.sorting.value.length > 1 &&
                            resource.table.columns.some(
                                (column) => column.name === list.sorting.value[0]?.id && column.sortable,
                            )
                        "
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
            <DataTablePagination
                :records="records"
                :table="resource.table"
                :label="t('table.pagination.label')"
                @change="turn"
            />
        </ListFrame>
    </section>
</template>
