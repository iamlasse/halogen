<script setup lang="ts">
import {
    userStorageKey,
    type BulkActionNames,
    type Column,
    type RecordActionState,
    type Records,
    type Resource,
    type SavedViews,
    type SortLevel,
    type TableLayout,
    type TableQuery,
} from '@halogenhq/core';
import {
    LIST_PROPS,
    LIST_SEARCH,
    RECORD_PROPS,
    searchDebounce,
    searchPlaceholder,
    type Selection,
} from '@halogenhq/core/table';
import { SearchIcon } from '@lucide/vue';
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import type { ActionRunner } from '@/lib/use-action-runner';
import type { EmbeddedTable } from '@/components/table/embedded-table';
import { fieldSurface } from '@/components/fields/control-state';
import FiltersTrigger from '@/components/filters/filters-trigger.vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import RenderHook from '@/components/render-hook.vue';
import Suspense from '@/components/suspense.vue';
import ReorderToggle from '@/components/table/reorder-toggle.vue';
import ViewPopover from '@/components/table/view-popover.vue';
import Input from '@/components/ui/input.vue';
import { useAuth, usePanel } from '@/lib/panel-context';
import { useSnapshot } from '@/lib/use-snapshot';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// The toolbar's actions and the selection bar load apart from the list's own code, as the list shows.
const DataTableBulkBar = defineAsyncComponent<typeof import('./data-table-bulk-bar.vue')>(
    () => import('./data-table-bulk-bar.vue'),
);
const DataTableLive = defineAsyncComponent<typeof import('./data-table-live.vue')>(
    () => import('./data-table-live.vue'),
);
const DataTablePolling = defineAsyncComponent<typeof import('./data-table-polling.vue')>(
    () => import('./data-table-polling.vue'),
);

// How often a live list polls in a panel that no Reverb server reaches, in milliseconds.
const LIVE_POLLING = 15_000;

// The list's toolbar: its search, the actions that run on no record, the selection bar in their place once records
// are selected, the filters, and the View button.
const {
    resource,
    base,
    embedded,
    infinite,
    // A list that scrolls infinitely polls while it shows its first page alone, which a reload replaces.
    scrolledOn,
    // A phone's window, where the filters and View open as bottom sheets.
    narrow,
    // The selection bar's: the list's selection and what the bulk actions read of the page.
    selection,
    records,
    query,
    runner,
    toolbarStates,
    bulkActions,
    reorder,
    filters,
    // The list's region width from which the filters sit beside it rather than behind their button.
    beside,
    shownColumns,
    layout,
    measure,
    title,
    savedViews,
    // The page's, which tells the saved view that the list shows.
    url,
    // The searches that the inputs start from, which change only when something other than the inputs changes them.
    searched,
} = defineProps<{
    resource: Resource;
    base: string;
    embedded?: EmbeddedTable;
    infinite: boolean;
    scrolledOn: boolean;
    narrow: boolean;
    selection: Selection;
    records: Records;
    query: TableQuery;
    runner: ActionRunner;
    toolbarStates: Record<string, RecordActionState>;
    bulkActions: BulkActionNames;
    reorder?: { reordering: boolean; inTableOrder: boolean };
    filters?: FiltersProps;
    beside: '3xl' | '4xl' | null;
    // What View offers: the columns the viewer shows, whose sortable ones sort the list.
    shownColumns: Column[];
    layout: TableLayout;
    measure: (id: string) => number | undefined;
    title: string | undefined;
    savedViews: SavedViews | null | undefined;
    url: string;
    searched: Record<string, string>;
}>();

const emit = defineEmits<{
    sort: [sort: string | undefined];
    group: [group: SortLevel | null];
    layout: [layout: TableLayout];
    // Applies the view's address, which the list visits.
    applyView: [url: string];
    // Lays the table out as the view keeps it, before its records come.
    viewLayout: [layout: TableLayout];
    search: [searches: Record<string, string>];
    reorder: [reordering: boolean];
    // Moves the focus, since the selection bar, with its count and Clear, is gone.
    deselected: [];
    'apply-filters': [values: FiltersProps['values']];
    'reset-filters': [];
}>();

const panel = usePanel();
const auth = useAuth();
const t = useTranslator();

// The toolbar holds the searches as the user types them, so that a keystroke renders it alone, not the rows. It takes
// them anew only when something other than the inputs changes them.
const drafts = ref<Record<string, string>>(searched);
watch(
    () => searched,
    (next) => (drafts.value = next),
);
const write = (name: string, value: string) => (drafts.value = { ...drafts.value, [name]: value });
// The inputs search as the user types, once they have been still for the table's debounce, unless the table searches
// as an input loses the focus. `search` skips the searches that the list already shows.
const onBlur = computed(() => resource.table.searchOnBlur === true);
const debounce = computed(() => searchDebounce(resource.table));
watch(drafts, (held, _, onCleanup) => {
    if (onBlur.value) return;
    const timer = setTimeout(() => emit('search', held), debounce.value);
    onCleanup(() => clearTimeout(timer));
});
const commit = () => emit('search', drafts.value);

// A list that polls reloads its records alone, so its query, and with it the selection, stays. A list of a panel
// that broadcasts refreshes as its records change, or polls when no Reverb server reaches it.
const live = computed(() => (embedded ? undefined : resource.table.live));
const polling = computed(
    () => resource.table.pollingInterval ?? (live.value && !panel.value.broadcasting ? LIVE_POLLING : undefined),
);
const bulkBar = computed(
    () => !reorder?.reordering && (resource.table.toolbarActions.length > 0 || !!resource.table.selectable),
);
// The View button holds the sort, the group, the columns and the saved views, and on a narrow list the filters.
const managesColumns = computed(() => resource.table.columns.some((column) => column.toggleable));
const view = computed(() =>
    shownColumns.some((column) => column.sortable) ||
    !!resource.table.groups?.length ||
    managesColumns.value ||
    !!savedViews
        ? {
              table: resource.table,
              columns: shownColumns,
              sort: query.sort,
              group: query.group,
              columnManager: managesColumns.value
                  ? { layout, measure, title, onApply: (next: TableLayout) => emit('layout', next) }
                  : undefined,
              savedViews: savedViews
                  ? {
                        views: savedViews,
                        url,
                        base,
                        layout,
                        onApply: (next: string) => emit('applyView', next),
                        onLayout: (next: TableLayout) => emit('viewLayout', next),
                    }
                  : undefined,
          }
        : undefined,
);
const columnSearches = computed(() => shownColumns.filter((column) => column.searchableIndividually));
// A row with nothing to show takes no room, while it keeps the polling and the selection bar mounted.
const showsControls = computed(
    () =>
        !!resource.table.searchable ||
        !!embedded?.actions ||
        !!live.value ||
        (!!polling.value && !!resource.table.pollingToggle) ||
        !!reorder ||
        !!filters ||
        !!view.value ||
        !!panel.value.renderHooks?.some((item) => item.hook === 'tableToolbarStart' || item.hook === 'tableToolbarEnd'),
);

const selected = useSnapshot(selection, ({ keys, allMatching }) => allMatching || keys.size > 0);
const selecting = computed(() => !!bulkBar.value && selected.value);

const storageKey = () => userStorageKey('polling', { auth: auth.value, panel: panel.value }, base);
const filterValues = computed(() => Object.keys(filters?.values ?? {}).length);
</script>

<template>
    <div v-if="embedded?.actions" class="@xl/list:hidden"><component :is="embedded.actions" /></div>
    <!-- The selection bar takes the row's place at the row's own height, so nothing under it moves. On a phone it
         sticks under the top bar, since picking more records scrolls the list a long way from it. -->
    <div
        :class="
            cn(
                'flex min-h-control min-w-0 items-center gap-2',
                !showsControls && !selecting && 'hidden',
                selecting &&
                    'max-sm:sticky max-sm:top-(--sticky-offset) max-sm:z-sticky max-sm:-my-2 max-sm:bg-background max-sm:py-2',
            )
        "
    >
        <RenderHook v-if="!selecting" hook="tableToolbarStart" />
        <div v-if="!selecting && resource.table.searchable" class="relative min-w-0 flex-1 basis-40 @md/list:max-w-sm">
            <AliasedIcon
                alias="tablesSearchField"
                :fallback="SearchIcon"
                class="absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
                :model-value="drafts[LIST_SEARCH] ?? ''"
                :placeholder="searchPlaceholder(resource.table, t, panel.locale)"
                :aria-label="t('table.search')"
                :maxlength="1000"
                :class="cn('h-control ps-8 text-ellipsis', fieldSurface)"
                @update:model-value="(value) => write(LIST_SEARCH, value)"
                @blur="onBlur && commit()"
                @keydown="(event) => onBlur && event.key === 'Enter' && commit()"
            />
        </div>
        <!-- Rendered on every page, since a selection made on another page outlives this one's rows. -->
        <Suspense v-if="bulkBar">
            <template #fallback><div v-if="selecting" aria-hidden="true" class="selection-bar flex-1" /></template>
            <DataTableBulkBar
                :selection="selection"
                :resource="resource"
                :records="records"
                :query="query"
                :url="embedded?.url"
                :runner="embedded?.runner ?? runner"
                :states="toolbarStates"
                :allowed="bulkActions"
                :table-prop="embedded?.prop"
                @deselected="emit('deselected')"
            />
        </Suspense>
        <!-- Grows from what it shows, so that its toolbar measures the row's room rather than its own width. -->
        <div v-if="embedded?.actions" :class="cn('hidden min-w-0 flex-auto', !selecting && '@xl/list:block')">
            <component :is="embedded.actions" />
        </div>
        <!-- Hidden rather than gone while records are selected, so that the polling goes on. -->
        <div :class="cn('ms-auto flex shrink-0 items-center gap-2', selecting && 'hidden')">
            <Suspense v-if="live && panel.broadcasting">
                <DataTableLive
                    :resource="resource.slug"
                    :auto="!!live.auto"
                    :only="LIST_PROPS"
                    :reset="infinite ? RECORD_PROPS : undefined"
                />
            </Suspense>
            <Suspense v-if="polling">
                <DataTablePolling
                    :interval="polling"
                    :only="embedded ? [embedded.prop] : LIST_PROPS"
                    :reset="infinite ? RECORD_PROPS : undefined"
                    :toggle="!!resource.table.pollingToggle"
                    :storage-key="storageKey()"
                    :held="scrolledOn"
                />
            </Suspense>
            <ReorderToggle
                v-if="reorder"
                :reordering="reorder.reordering"
                :in-table-order="reorder.inTableOrder"
                @toggle="emit('reorder', $event)"
            />
            <div
                v-if="filters"
                :class="
                    cn(
                        'flex',
                        view && 'hidden @md/list:flex',
                        beside === '3xl' && '@3xl/list:hidden',
                        beside === '4xl' && '@4xl/list:hidden',
                    )
                "
            >
                <FiltersTrigger
                    v-bind="filters"
                    :sheet="narrow"
                    @apply="(values) => emit('apply-filters', values)"
                    @reset="emit('reset-filters')"
                />
            </div>
            <ViewPopover
                v-if="view"
                v-bind="view"
                :sheet="narrow"
                :class="filters ? 'hidden @md/list:flex' : undefined"
                @sort="emit('sort', $event)"
                @group="emit('group', $event)"
                @apply="emit('applyView', $event)"
                @layout="emit('viewLayout', $event)"
            />
            <ViewPopover
                v-if="view && filters"
                v-bind="view"
                :sheet="narrow"
                class="@md/list:hidden"
                :filters="filters"
                :active-filters="filterValues"
                @sort="emit('sort', $event)"
                @group="emit('group', $event)"
                @apply="emit('applyView', $event)"
                @layout="emit('viewLayout', $event)"
                @apply-filters="(values) => emit('apply-filters', values)"
                @reset-filters="emit('reset-filters')"
            />
            <RenderHook hook="tableToolbarEnd" />
        </div>
    </div>
    <div v-if="columnSearches.length > 0" class="flex flex-wrap items-center gap-2">
        <Input
            v-for="column in columnSearches"
            :key="column.name"
            :model-value="drafts[column.name] ?? ''"
            :placeholder="t('table.search_column', { label: column.label })"
            :aria-label="t('table.search_column', { label: column.label })"
            :maxlength="1000"
            :class="cn('h-control max-w-48 min-w-0 flex-1 basis-32 text-ellipsis', fieldSurface)"
            @update:model-value="(value) => write(column.name, value)"
            @blur="onBlur && commit()"
            @keydown="(event) => onBlur && event.key === 'Enter' && commit()"
        />
    </div>
</template>
