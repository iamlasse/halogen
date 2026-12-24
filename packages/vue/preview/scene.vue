<script setup lang="ts">
import {
    registerCatalog,
    type Column,
    type FilterValue,
    type SortLevel,
    type TableLayout as Layout,
} from '@halogenhq/core';
import { ref } from 'vue';
import english from '@halogenhq/core/lang/en.json';
import filters from './filters.json';
import views from './views.json';
import '@/css/app.css';
import FiltersTrigger from '@/components/filters/filters-trigger.vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';
import DisplayPopover from '@/components/tables/display-popover.vue';
import ListSearch from '@/components/tables/list-search.vue';
import SavedViewsMenu from '@/components/tables/saved-views-menu.vue';
import { useTranslator } from '@/lib/i18n';

// The fixture: the panel's messages, the saved views that the menu shows and the filters that the form holds, in
// their states on the wire (`views.json`, `filters.json`). The frozen conformance scenes and the docs' frame join
// when their machinery ports.
const catalogUrl = '/admin/lang/en.js';
registerCatalog(catalogUrl, english);

const layout: Layout = {
    density: 'compact',
    columnOrder: [],
    pinned: [],
    columnVisibility: {},
    columnSizing: {},
};

const columns = [
    { component: 'TextColumn', name: 'title', label: 'Title', sortable: true, toggleable: false },
    { component: 'TextColumn', name: 'author', label: 'Author', sortable: true, toggleable: true },
    { component: 'TextColumn', name: 'status', label: 'Status', sortable: true, toggleable: true },
    { component: 'TextColumn', name: 'created', label: 'Created', sortable: false, toggleable: true },
] as unknown as Column[];

const sort = ref<SortLevel[]>([{ name: 'title', descending: false }]);
const tableLayout = ref<Layout>(layout);

const wireTable = {
    filtersFormSchema: undefined,
    filtersFormMaxHeight: undefined,
    ...filters.table,
} as unknown as FiltersProps['table'];
// The JSON-less half of the fixture widens, so the wire's literals come back by the cast.
const displayTable = {
    columns,
    groups: [{ name: 'status', label: 'Status' }],
    density: 'compact',
} as unknown as import('@halogenhq/core').Table;

const values = ref<Record<string, FilterValue>>({ status: 'published' });
const apply = (next: Record<string, FilterValue>) => (values.value = next);
const reset = () => (values.value = {});

const search = ref('');
const t = useTranslator();
</script>

<template>
    <div data-halogen-scene="" class="flex min-h-control min-w-0 items-center gap-2">
        <SavedViewsMenu
            :views="views"
            :shown="undefined"
            url="/admin/posts?filter[status]=published"
            base="/admin/posts"
            :layout="layout"
        />
        <ListSearch
            :value="search"
            :placeholder="t('table.search')"
            has-shortcut
            @update:value="(value) => (search = value)"
            @clear="search = ''"
        />
        <FiltersTrigger
            :table="wireTable"
            layout="dropdown"
            :values="values"
            :labels="{}"
            options-url="/admin/posts"
            :sheet="false"
            @apply="apply"
            @reset="reset"
        />
        <DisplayPopover
            :table="displayTable"
            :columns="columns"
            :sort="sort"
            :group="null"
            :sheet="false"
            :column-manager="{
                layout: tableLayout,
                measure: () => undefined,
                onChange: (next) => (tableLayout = next),
            }"
            @sort="(next) => (sort = next ? [{ name: next.replace(/^-/, ''), descending: next.startsWith('-') }] : [])"
            @group="(next) => (sort = next ? [next] : [])"
        />
        <span class="text-sm text-muted-foreground" data-halogen-results>{{
            t('controls.results', { count: 12 })
        }}</span>
    </div>
</template>
