<script setup lang="ts">
import {
    listUrl,
    type ActionGroup,
    type ActionItem,
    type BulkActionNames,
    type FilterIndicator,
    type RecordAbilities,
    type RecordActionState,
    type RecordGroup,
    type RecordUrls,
    type RecordVersions,
    type Records,
    type Resource,
    type ResourceRecord,
    type SavedViews,
    type TableQuery,
} from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { besideFrom } from '@halogenhq/core/filters';
import { RECORD_PROPS, listsTableOrder, opensDefaultView, shownTab, type ListParams } from '@halogenhq/core/table';
import { Fragment, computed, h, provide, ref, shallowRef, toRef, watch, type SetupContext, type VNode } from 'vue';
import ViewModal from '@/components/actions/view-modal.vue';
import SharedMenus from '@/components/actions/shared-menus.vue';
import SharedTips from '@/components/patterns/shared-tips.vue';
import { type MenuTarget } from '@/components/actions/shared-menus';
import { ROWS } from '@/components/table/data-table-cells';
import { type Drawn } from '@/components/table/data-table-cells';
import DataTableEmpty from '@/components/table/data-table-empty.vue';
import DataTableGrid from '@/components/table/data-table-grid.vue';
import ListCards from '@/components/table/list-cards.vue';
import DataTablePagination from '@/components/table/data-table-pagination.vue';
import DataTableScroll from '@/components/table/data-table-scroll.vue';
import ListFrame from '@/components/table/list-frame.vue';
import ListToolbar from '@/components/table/list-toolbar.vue';
import ContentLocaleSwitcher from '@/components/form/content-locale-switcher.vue';
import FiltersPanel from '@/components/filters/filters-panel.vue';
import { SUMMARIES, TAB_COUNTS } from '@/components/table/late-props';
import { useListTable } from '@/components/table/use-list-table';
import type { ClientTable } from '@/lib/table-features';
import { clientTable } from '@/lib/client-table-features';
import { renderHooksAt } from '@halogenhq/core';
import { useRowExpansion } from '@/components/table/use-row-expansion';
import { useRowTarget } from '@/components/table/use-row-target';
import { useRowsContext } from '@/components/table/use-rows-context';
import { useTableLayout } from '@/components/table/use-table-layout';
import { provideRecords } from '@/components/columns/records-context';
import FilterIndicators from '@/components/filters/filter-indicators.vue';
import Suspense from '@/components/suspense.vue';
import type { FooterSummaries } from '@/components/table/data-table-summary';
import type { EmbeddedTable } from '@/components/table/embedded-table';
import { useKept } from '@/lib/use-kept';
import { useFilterLabels } from '@/lib/use-filter-labels';
import { useListSession } from '@/lib/use-list-session';
import { useActionRunner } from '@/lib/use-action-runner';
import { useIsBelow } from '@/lib/use-breakpoint';
import { useSelection } from '@/lib/use-selection';
import { useSnapshot } from '@/lib/use-snapshot';
import { useTranslator } from '@/lib/i18n';
import { usePanel, usePlace } from '@/lib/panel-context';

// A table on no page, such as a select's or a screen's, whose records a request of its own loads: `visit` asks for
// what the user changed, in place of a visit that reloads the page's prop.
type TableSource = {
    visit: (params: ListParams) => void;
    loading: boolean;
};

// The list: its region, its toolbar, the table over its records, and the pager — every rung over the list's own
// session, which turns what the user does into visits and answers with what the page shows.
const {
    resource: schema,
    records,
    can,
    recordUrls = {},
    recordActions = {},
    bulkActions = {},
    recordVersions = {},
    // The empty state offers the header actions that the table names, as the toolbar does those that run on no record.
    toolbarStates = {},
    headerActions = [],
    query,
    groups,
    filterIndicators,
    tabCounts,
    summaries,
    searchCapped = false,
    canCreate = false,
    // When the panel keeps saved views, with the page's URL, which tells the one that the list shows.
    savedViews,
    url = '',
    // The page's other props that read the list's query, such as its widgets', which each change of it reloads.
    queryProps = [],
    embedded,
    editInModal,
    source,
    // Draws a row's expansion from the row's own data, as the Activity page does, rather than the table's infolist.
    renderExpansion,
    // A client-side table's features and options: its wrapper hands them in, and a schema that is `clientSide`
    // takes the browser's own here, as react's ClientDataTable does.
    client: givenClient,
} = defineProps<{
    resource: Resource;
    records: Records;
    can: RecordAbilities;
    recordUrls?: RecordUrls;
    recordActions?: RecordActionStates;
    bulkActions?: BulkActionNames;
    recordVersions?: RecordVersions;
    toolbarStates?: Record<string, RecordActionState>;
    headerActions?: ActionItem[];
    query: TableQuery;
    groups?: RecordGroup[] | null;
    summaries?: FooterSummaries | null;
    filterIndicators?: Record<string, FilterIndicator[]> | null;
    // Arrives as a deferred prop.
    tabCounts?: Record<string, number> | null;
    searchCapped?: boolean;
    canCreate?: boolean;
    savedViews?: SavedViews | null;
    url?: string;
    queryProps?: string[];
    embedded?: EmbeddedTable;
    // A simple resource's rows open the list's modal through a partial reload of `only`, not the edit page.
    editInModal?: { url: (record: ResourceRecord) => string; only: string[] };
    // In place of the page's visit, when what opened the table loads it.
    source?: TableSource;
    renderExpansion?: (record: ResourceRecord) => Drawn;
    client?: ClientTable;
}>();

type RecordActionStates = Record<string, Record<string, RecordActionState>>;

// The counts of the tabs and the summaries of every record come after the rows: each is provided to the piece that
// draws it, which reads `undefined` until the page brings it.
provide(
    TAB_COUNTS,
    toRef(() => tabCounts ?? undefined),
);
provide(
    SUMMARIES,
    toRef(() => summaries ?? undefined),
);

const panel = usePanel();
const place = usePlace();
const t = useTranslator();
// An embedded table's reload brings its schema anew with its records.
const resource = useKept(() => schema);
const base = computed(() => `${panel.value.path}/${resource.value.slug}`);
const listBase = computed(() => listUrl(panel.value.path, resource.value));
const narrow = useIsBelow('sm');
// An embedded table shows the content locale of the page that embeds it.
const listLocales = computed(() => (embedded ? undefined : resource.value.table.locales));
const client = computed(() => givenClient ?? (resource.value.table.clientSide && !embedded ? clientTable : undefined));
// A row of every column would scroll sideways on a phone, so there each record is a card, unless the table opts out,
// and a table with a columns layout lays its records out as cards at every width.
const cards = computed(
    () =>
        (resource.value.table.columnsLayout ?? []).length > 0 ||
        (narrow.value && resource.value.table.withoutStackedOnMobile !== true),
);
// A client-side table sorts and searches in the browser, and a list that scrolls infinitely joins its pages.
const infinite = computed(() => !!resource.value.table.infiniteScroll && !embedded);

const expansion = useRowExpansion({
    resource: resource.value,
    base: listBase.value,
    embedded: !!embedded,
    renderExpansion,
});
const rules = useRowTarget(() => ({
    resource: resource.value,
    records,
    can,
    recordUrls,
    recordActions,
    bulkActions,
    base: base.value,
    panelPath: panel.value.path,
    embedded: !!embedded,
    editInModal,
    expands: expansion.expands,
}));
const { layout, setLayout, schemaColumns, shownColumns, linkColumns, title, columnPinning, ...elements } =
    useTableLayout({
        resource: resource.value,
        base: listBase.value,
        namespace: embedded?.namespace,
        narrow,
        expands: expansion.expands,
    });
// The render hooks of each row's actions share the actions' cell, whose column stays out while no row of the page
// has anything to put in it.
const hasRowHooks = computed(() => {
    const hooks = renderHooksAt(panel.value?.renderHooks, place.value);
    return hooks.some((item) => item.hook === 'tableRecordActionsBefore' || item.hook === 'tableRecordActionsAfter');
});
const rowActions = computed(() => actionsOf(resource.value.table.recordActions));
const showsActions = computed(
    () =>
        records.data.length > 0 &&
        records.data.some((record) =>
            rowActions.value.some((action) => recordActions[rules.value.key(record)]?.[action.name]),
        ),
);
const filters = computed(() => query.filters);
const labels = useFilterLabels(() => resource.value.table.filters, filters, listBase);
const listRunner = useActionRunner(
    embedded
        ? { slug: resource.value.slug, resourceUrl: base.value }
        : {
              slug: resource.value.slug,
              resourceUrl: base.value,
              deepLinks: resource.value.table.recordActions,
              uploads: { resource: resource.value.slug },
          },
);
// A reorderable table's rows move by their handles while the user reorders them, in the table's own order, which a
// search, a filter or a sort ends.
const reorderable = computed(() => !!resource.value.table.reorderable && !embedded && !cards.value);
const reorderingOn = ref(false);
const inTableOrder = computed(() => listsTableOrder(query, resource.value.table));
const reordering = computed(() => reorderable.value && reorderingOn.value && inTableOrder.value);
watch(reordering, (on) => !on && (reorderingOn.value = false));
// The View page of the record that a row previews, in a modal, which stays mounted as it closes.
const preview = ref<{ key: string; open: boolean } | null>(null);
const views = embedded ? null : savedViews;
const session = useListSession(() => ({
    resource: resource.value,
    base: listBase.value,
    query,
    records,
    searchCapped,
    hasDefaultView: !!views && opensDefaultView(views.views),
    queryProps,
    embedded: embedded ? { namespace: embedded.namespace, prop: embedded.prop } : undefined,
    load: source?.visit,
}));
const snapshot = useSnapshot(session, (state) => state);
const loading = computed(() => source?.loading ?? snapshot.value.loading);

const list = useListTable({
    resource: resource.value,
    records: () => records,
    query: () => query,
    client: client.value,
    groups: () => groups ?? null,
    infinite: infinite.value,
    rules,
    expands: expansion.expands,
    layout,
    setLayout,
    columnPinning,
    reordering,
    showsActions,
    sortBy: session.sort,
});
const selection = useSelection(() => ({
    query,
    rows: list.rows.value.filter((row) => rules.value.isSelectable(row.original)).map((row) => row.id),
    versions: recordVersions,
    held: embedded?.choosing?.held,
}));
// The list's element, which the shortcuts of its rows look for the focus in. A template ref on a component holds the
// component, not its element.
const listElement = shallowRef<HTMLElement | null>(null);
const setList = (element: unknown) =>
    (listElement.value = (element as { $el?: HTMLElement } | null)?.$el ?? (element as HTMLElement | null) ?? null);
const { rows: rowsContext, stateOf } = useRowsContext(() => ({
    list: listElement,
    resource: resource.value,
    records,
    recordActions,
    recordVersions,
    base: base.value,
    listBase: listBase.value,
    panelPath: panel.value.path,
    embedded,
    runner: listRunner,
    selection,
    shownRows: list.shownRows.value,
    linkColumns: linkColumns.value,
    title: title.value,
    cards: cards.value,
    infinite: infinite.value,
    rules,
    expansion,
    hasRowHooks: hasRowHooks.value,
    reordering: reordering.value,
    onPreview: (key: string) => (preview.value = { key, open: true }),
}));
// The table hands the grid what its rows share, and the cells what page they draw.
provide(ROWS, rowsContext);
provideRecords(() => records);
const menus = computed(() => rowsContext.menus);

// What a menu that the rows share shows on the row that opened it.
const menuItems = (group: ActionGroup, { row: key, trigger }: MenuTarget): VNode | null => {
    const row = list.shownRows.value.find((row) => row.id === key);
    const drawn = row && rowsContext.menuItems(stateOf(row), group, trigger);
    return drawn ? h(Fragment, null, Array.isArray(drawn) ? drawn : [drawn]) : null;
};

// A table without its toolbar keeps the query that it came with, so its empty state offers no Reset.
const toolbar = computed(() => !embedded?.withoutToolbar);
const narrowed = computed(
    () =>
        toolbar.value &&
        (!!query.search || Object.keys(query.searchColumns).length > 0 || Object.keys(filters.value).length > 0),
);
// The filters open behind a button, unless the table lays them out beside the list, which they then are once the
// list's region is wide enough for both, from `besideFrom`'s container size.
const filtersLayout = computed(() => resource.value.table.filtersLayout);
const hasFilters = computed(() => toolbar.value && resource.value.table.filters.length > 0);
const beside = computed(() => (hasFilters.value ? besideFrom(filtersLayout.value) : null));

const filterProps = computed(() =>
    hasFilters.value
        ? {
              table: resource.value.table,
              layout: filtersLayout.value,
              values: filters.value,
              labels: labels.value,
              optionsUrl: listBase.value,
          }
        : undefined,
);
const someFilterOn = computed(
    () => toolbar.value && resource.value.table.filters.some((filter) => filters.value[filter.name] !== undefined),
);
const createUrl = computed(() => (canCreate && !embedded && !editInModal ? `${base.value}/create` : null));
const paginationLabel = computed(() =>
    embedded
        ? t('table.pagination.label_of', {
              table: resource.value.table.heading ?? resource.value.navigationLabel,
          })
        : t('table.pagination.label'),
);
// The sort of several levels numbers its first only where that column shows and sorts.
const multiSort = computed(
    () =>
        list.sorting.value.length > 1 &&
        shownColumns.value.some((column) => column.name === list.sorting.value[0]?.id && column.sortable),
);
const reorderingProps = computed(() => (reordering.value ? { base: base.value } : undefined));
// The scroll comes with the table's own code: a lazy one would mount the rows again as it loaded, taking the focus.
const Rows = ({ infinite: scrolls }: { infinite: boolean }, { slots }: SetupContext) =>
    scrolls
        ? h(DataTableScroll, { props: RECORD_PROPS }, { default: slots.default })
        : h(Fragment, null, slots.default?.());
</script>

<template>
    <ListFrame
        :ref="setList"
        :resource="resource"
        :embedded="!!embedded"
        :heading-level="embedded?.headingLevel"
        :saved-views="views"
        :url="url"
        :tab="shownTab(resource.table, query)"
        @layout="setLayout"
        @tab="session.showTab"
    >
        <!-- The filters' place while they draw beside the list, above or below its content: a row of controls in the
             panel's own look, which applies as it changes. -->
        <div v-if="beside === '3xl' && filtersLayout !== 'belowContent' && filterProps" class="hidden @3xl/list:block">
            <FiltersPanel v-bind="filterProps" @apply="(values) => session.filter(values)" />
        </div>
        <!-- An embedded table shows the content locale of the page that embeds it. -->
        <ContentLocaleSwitcher
            v-if="listLocales"
            :locales="listLocales.available"
            :value="query.locale ?? listLocales.active"
            :on-change="session.showLocale"
        />
        <ListToolbar
            v-if="toolbar"
            :resource="resource"
            :base="listBase"
            :embedded="embedded"
            :infinite="infinite"
            :scrolled-on="infinite && records.data.length > records.per_page"
            :narrow="narrow"
            :selection="selection"
            :records="records"
            :query="query"
            :runner="listRunner"
            :toolbar-states="toolbarStates"
            :bulk-actions="bulkActions"
            :reorder="reorderable ? { reordering, inTableOrder } : undefined"
            :filters="filterProps"
            :beside="beside"
            :shown-columns="shownColumns"
            :layout="layout"
            :measure="elements.widthOf"
            :title="title"
            :saved-views="views"
            :url="url"
            :searched="snapshot.searched"
            @deselected="elements.tableElement.value?.caption?.focus()"
            @reorder="(next) => (reorderingOn = next)"
            @sort="session.sort"
            @group="session.group"
            @layout="setLayout"
            @view-layout="setLayout"
            @apply-view="session.open"
            @search="session.search"
            @apply-filters="session.filter"
            @reset-filters="session.reset"
        />
        <!-- shortcut: vue's Tip and Reason each carry their own popup, where react wraps the rows in one of each. -->
        <Suspense v-if="someFilterOn">
            <FilterIndicators
                :filters="resource.table.filters"
                :values="filters"
                :labels="labels"
                :indicators="filterIndicators ?? undefined"
                :on-change="session.changeFilter"
                :on-reset="session.reset"
            />
        </Suspense>
        <SharedTips>
            <SharedMenus :groups="menus">
                <template #items="{ group, target }"><component :is="menuItems(group, target)" /></template>
                <ListCards
                    v-if="cards"
                    :resource="resource"
                    :state-of="stateOf"
                    :runs="list.runs.value"
                    :is-empty="list.rows.value.length === 0"
                    :selectable="rules.selectable && embedded?.choosing?.multiple !== false"
                    :loading="loading"
                    :columns="shownColumns"
                    :link-column="linkColumns[0]"
                    :is-collapsed="list.isCollapsed"
                    :group-props="list.groupProps"
                >
                    <template #empty>
                        <DataTableEmpty
                            :resource="resource"
                            :narrowed="narrowed"
                            :create-url="createUrl"
                            :header-actions="headerActions"
                            :states="toolbarStates"
                            :on-reset="session.reset"
                        />
                    </template>
                </ListCards>
                <component :is="Rows" v-else :infinite="infinite">
                    <DataTableGrid
                        :table="list.table"
                        :resource="resource"
                        :layout="layout"
                        :schema-columns="schemaColumns"
                        :runs="list.runs.value"
                        :multi-sort="multiSort"
                        :loading="loading"
                        :table-ref="elements.tableElement"
                        :state-of="stateOf"
                        :row-indexes="list.rowIndexes.value"
                        :group-props="list.groupProps"
                        :is-collapsed="list.isCollapsed"
                        :reordering="reorderingProps"
                    >
                        <template #empty>
                            <DataTableEmpty
                                :resource="resource"
                                :narrowed="narrowed"
                                :create-url="createUrl"
                                :header-actions="headerActions"
                                :states="toolbarStates"
                                :on-reset="session.reset"
                            />
                        </template>
                    </DataTableGrid>
                </component>
            </SharedMenus>
        </SharedTips>
        <p v-if="searchCapped" role="status" class="text-sm text-muted-foreground">{{ t('table.search_capped') }}</p>
        <DataTablePagination
            v-if="!embedded?.withoutPagination && !infinite"
            :records="list.paged.value"
            :table="resource.table"
            :search-capped="searchCapped"
            :label="paginationLabel"
            @change="session.visit"
        />
        <template #modals>
            <!-- The modal of the action that a row runs, which the runner holds — the page renders it once, away from
                 the trigger that a run may take away. -->
            <component :is="listRunner.modal.value" v-if="!embedded && listRunner.modal.value" />
            <ViewModal
                v-if="preview"
                :resource-url="base"
                :record-key="preview.key"
                :open="preview.open"
                :final-focus="() => null"
                :on-closed="() => (preview = null)"
                @update:open="(open) => preview && (preview.open = open)"
            />
        </template>
    </ListFrame>
</template>
