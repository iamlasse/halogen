<script setup lang="ts">
import {
    listUrl,
    type FilterValue,
    type Resource,
    type ResourceRecord,
    type ActionGroup,
    type SavedViews,
    type SortLevel,
} from '@halogenhq/core';
import {
    carriedList,
    LIST_SEARCH,
    rowRules,
    shownTab,
    type Selection,
} from '@halogenhq/core/table';
import { computed, onBeforeUpdate, onMounted, provide, reactive, ref, shallowRef } from 'vue';
import viewsFixture from './views.json';
import { useActionRunner } from '@/components/actions/action-runner';
import { SharedMenus, type MenuTarget } from '@/components/actions/action-group-menu';
import { RowMenuItems } from '@/components/actions/record-actions';
import DataTableEmpty from '@/components/table/data-table-empty.vue';
import DataTablePagination from '@/components/table/data-table-pagination/data-table-pagination.vue';
import { ROWS } from '@/components/table/data-table-cells';
import { RECORDS } from '@/components/columns/text-column';
import { DataTableGrid } from '@/components/table/data-table-grid';
import { ListFrame } from '@/components/table/list-frame';
import ListToolbar from '@/components/table/list-toolbar.vue';
import type { FooterSummaries } from '@/components/table/data-table-summary';
import { SUMMARIES } from '@/components/table/late-props';
import { useListTable } from '@/components/table/use-list-table';
import { useRowExpansion } from '@/components/table/use-row-expansion';
import { useRowsContext } from '@/components/table/use-rows-context';
import { useTableLayout } from '@/components/table/use-table-layout';
import { useFilterLabels } from '@/lib/use-filter-labels';
import { usePanel } from '@/lib/panel-context';
import { useSelection } from '@/lib/use-selection';
import { elementOf } from '@/lib/element-of';
import { useIsBelow } from '@/lib/use-breakpoint';
import { useTranslator } from '@/lib/i18n';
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
const listElement = shallowRef<HTMLElement | null>(null);
const setList = (element: unknown) => (listElement.value = elementOf(element as never));
const narrow = useIsBelow('sm');
// The composables read the resource through a ref, as the table's own root hands them one.
const res = computed(() => resource);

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
const listBase = computed(() => listUrl(panel.value.path, resource));
const base = computed(() => `${panel.value.path}/${resource.slug}`);

// The list's query, which its inputs write field by field, as a list's session writes the page's.
const query = reactive({ ...first });
// A search or a filter narrows the list, so records may exist but not match.
const narrowed = computed(
    () =>
        !!query.search ||
        Object.keys(query.searchColumns).length > 0 ||
        Object.keys(query.filters).length > 0,
);
const carried = computed(() => carriedList(resource, query));

const expansion = useRowExpansion({
    resource: res,
    records: () => records,
    embedded: () => false,
    isDrawn: false,
    canExpand: () => true,
});
const rules = computed(() =>
    rowRules({
        resource,
        records,
        can,
        recordUrls: {},
        recordActions,
        list: carried.value,
        bulkActions,
        base: base.value,
        panelPath: panel.value.path,
        embedded: undefined,
        expands: expansion.expands.value,
    }),
);
const layout = useTableLayout({
    resource: res,
    base: listBase,
    namespace: () => undefined,
    narrow: computed(() => narrow.value),
    expands: expansion.expands,
});
const pinning = computed(() => layout.columns.value.pinning);

// The sort goes where a list's does: into its query, which this list keeps by its own hand (the list session reads the
// parameter back with core's `sortLevels`, which its own test round-trips).
const sortBy = (sort: string | undefined) =>
    Object.assign(query, {
        sort: (sort ?? '')
            .split(',')
            .filter(Boolean)
            .map((level) => ({
                name: level.replace(/^-/, ''),
                descending: level.startsWith('-'),
            })),
    });
const list = useListTable(
    { query, groups: undefined },
    {
        resource: res,
        sort: () => query.sort,
        records: computed(() => records),
        infinite: computed(() => false),
        rules,
        expands: expansion.expands,
        layout: layout.layout,
        setLayout: layout.setLayout,
        columnPinning: pinning,
        reordering: computed(() => false),
        open: computed(() => undefined),
        showsActions: computed(() => true),
        sortBy,
    },
);
const { table, rows, paged, runs, shownRows, rowIndexes, isCollapsed, groupProps } = list;
const selection = useSelection(() => ({
    query,
    rows: rows.value.filter((row) => rules.value.isSelectable(row.original)).map((row) => row.id),
    versions: {},
}));
const runner = useActionRunner(() => ({
    slug: resource.slug,
    resourceUrl: base.value,
    deepLinks: resource.table.recordActions,
    uploads: { resource: resource.slug },
}));

// The toolbar's inputs write the list's query, which this list keeps by its own hand.
const searched = ref<Record<string, string>>({ [LIST_SEARCH]: first.search ?? '' });
const filterValues = computed<Record<string, FilterValue>>(() => query.filters);
const filterLabels = useFilterLabels(() => ({
    filters: resource.table.filters,
    values: filterValues.value,
    optionsUrl: listBase.value,
}));
const filters = computed(() =>
    resource.table.filters.length > 0
        ? {
              table: resource.table,
              layout: resource.table.filtersLayout,
              values: filterValues.value,
              labels: filterLabels.value,
              optionsUrl: listBase.value,
              onApply: (values: Record<string, FilterValue>) => Object.assign(query, { filters: values, page: 1 }),
              onReset: () => Object.assign(query, { filters: {}, page: 1 }),
          }
        : undefined,
);
const search = (searches: Record<string, string>) => {
    searched.value = searches;
    Object.assign(query, { search: searches[LIST_SEARCH] || null, page: 1 });
};
const group = (next: SortLevel | null) => Object.assign(query, { group: next });
// A turned page goes into the list's query, as its session takes it.
const turned = ref('');
const turn = (changes: Record<string, unknown>) => {
    turned.value = JSON.stringify(changes);
    Object.assign(query, changes);
};
const views: SavedViews = viewsFixture;
// The query's tab, or the table's default, or its first.
const tab = computed(() => shownTab(resource.table, query));
const setTab = (name: string) => Object.assign(query, { tab: name, page: 1 });
const pageUrl = () => `${location.pathname}${location.search}`;

const { rows: shared, stateOf } = useRowsContext(
    { records, embedded: undefined, recordActions, recordVersions: {} },
    {
        list: listElement,
        resource: res,
        base,
        listBase,
        carried,
        panelPath: () => panel.value.path,
        runner,
        selection,
        shownRows,
        columns: layout.columns,
        cards: computed(() => false),
        infinite: computed(() => false),
        rules,
        expansion,
        drawExpansion: undefined,
        hasRowHooks: computed(() => false),
        nesting: computed(() => undefined),
        treeColumn: computed(
            () => layout.columns.value.recordTitle ?? layout.columns.value.title ?? layout.columns.value.shown[0]?.name,
        ),
        reordering: computed(() => false),
        onPreview: () => {},
    },
);
// The table hands the grid what its rows share.
provide(ROWS, shared);
provide(RECORDS, () => records);
const rowOf = (key: string) => shownRows.value.find((row) => row.id === key);
const menuItems = (group: ActionGroup, { row: key, trigger }: MenuTarget) => {
    const row = rowOf(key);
    return row && { ...shared.actionsOf(stateOf(row)), group, trigger };
};
provide(
    SUMMARIES,
    () =>
        (scene?.pageSummaries || scene?.allSummaries
            ? ({ page: scene.pageSummaries, all: scene.allSummaries } as unknown as FooterSummaries)
            : undefined),
);

const gridBody = computed(() => ({
    runs: runs.value,
    loading: false,
    stateOf,
    groupProps,
    isCollapsed,
    table,
    layout: layout.layout.value,
    schemaColumns: layout.schemaColumns.value,
    recordTitleColumn: layout.columns.value.recordTitle,
    pinning: pinning.value,
    levels: query.sort.length,
    rowIndexes: rowIndexes.value,
    nesting: undefined,
}));
const emptyState = computed(() => ({
    narrowed: narrowed.value,
    tab: undefined,
    isBlank: records.data.length === 0,
    canCreate: true,
    isSimple: false,
    headerActions: resource.table.headerActions,
    states: toolbarStates,
}));
</script>

<template>
    <section :data-scene="name" :data-turned="turned" class="min-w-0">
        <p class="mb-2 text-xs text-muted-foreground">{{ name }}</p>
        <ListFrame
            :ref="setList"
            :resource="resource"
            :embedded="false"
            :is-card="false"
            :narrow="narrow"
            :saved-views="views"
            :url="pageUrl()"
            :tab="tab"
            :side="null"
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
                :shown-columns="layout.columns.value.shown"
                :layout="layout.layout.value"
                :measure="layout.widthOf"
                :title="layout.columns.value.title"
                :has-views-menu="false"
                :has-chips="false"
                :searched="searched"
                @search="search"
                @sort="sortBy"
                @group="group"
                @list-layout="() => {}"
                @layout="layout.setLayout"
            />
            <SharedMenus :groups="shared.menus">
                <div style="container-type: inline-size">
                    <DataTableGrid
                        :resource="resource"
                        v-bind="gridBody"
                        :keeps-header="narrowed"
                        @table="(element: HTMLTableElement | null) => (layout.tableElement.value = element)"
                    >
                        <template #empty>
                            <DataTableEmpty :resource="resource" v-bind="emptyState" @reset="() => {}" />
                        </template>
                    </DataTableGrid>
                </div>
                <template #items="{ group, target }">
                    <RowMenuItems v-if="menuItems(group, target)" v-bind="menuItems(group, target)!" />
                </template>
            </SharedMenus>
            <DataTablePagination
                :records="paged"
                :resource="resource"
                :search-capped="false"
                :label="t('table.pagination.label')"
                @change="turn"
            />
        </ListFrame>
    </section>
</template>
