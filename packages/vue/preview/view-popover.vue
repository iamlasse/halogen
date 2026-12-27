<script lang="ts">
import type { Resource } from '@halogenhq/core';

type Scene = { resource: Resource };

// One grouped list of the corpus, whose columns sort, group and toggle: what the View button has to hold.
const grouping = import.meta.glob<Scene>('@corpus/previews/tables/grouping/1.json', {
    eager: true,
    import: 'default',
});
</script>

<script setup lang="ts">
import { defaultLayout, type TableLayout } from '@halogenhq/core';
import type { FilterValue } from '@halogenhq/core';
import { computed, ref } from 'vue';
import ColumnManager from '@/components/table/column-manager.vue';
import SavedViewsMenu from '@/components/table/saved-views-menu.vue';
import { SavedViewLayout } from '@/components/table/saved-views-menu';
import ViewPopover from '@/components/table/view-popover.vue';
import views from './views.json';

// The View button, the column manager and the saved views' menu, as a list's toolbar holds them. Each list keeps its
// layout by its own hand, where the table keeps it for real.
const resource = Object.values(grouping)[0]!.resource;
const table = computed(() => resource.table);
const columns = computed(() => table.value.columns);
const layout = ref<TableLayout>(defaultLayout(table.value.columns, table.value.density ?? undefined));
const defaults = computed(() => defaultLayout(table.value.columns, table.value.density ?? undefined));
const last = ref('');
// The filters of a narrow list, one applying.
const filters = computed(() => ({
    table: table.value,
    layout: 'dropdown' as never,
    values: { status: 'pending' } as Record<string, FilterValue>,
    labels: {},
    optionsUrl: '/admin/orders',
}));

const columnManager = computed(() => ({
    layout: layout.value,
    measure: () => undefined,
    title: 'number',
    onApply: (next: TableLayout) => (layout.value = next),
}));
const savedViews = computed(() => ({
    views,
    url: '/admin/orders?sort=-number',
    base: '/admin/orders',
    layout: layout.value,
    onApply: (url: string) => (last.value = `apply ${url}`),
    onLayout: (next: TableLayout) => (layout.value = next),
}));
</script>

<template>
    <div data-halogen-view-popover="" class="flex max-w-5xl flex-col gap-6">
        <section data-scene="View: sort, group, columns, saved views" class="flex flex-col gap-2">
            <p class="text-xs text-muted-foreground">
                View: sort, group, columns, saved views — density {{ layout.density }}, pinned
                {{ layout.pinned.join(',') || 'none' }}, order
                {{
                    Object.keys(layout.columnVisibility ?? {})
                        .filter((k) => layout.columnVisibility[k] === false)
                        .join(',') || 'all shown'
                }}
                · {{ last || 'no view applied' }}
            </p>
            <div class="@container/list flex min-h-control min-w-0 items-center gap-2">
                <ViewPopover
                    :sheet="false"
                    :table="table"
                    :columns="columns"
                    :sort="[]"
                    :group="null"
                    :column-manager="columnManager"
                    :saved-views="savedViews"
                    @sort="last = `sort ${$event ?? 'default'}`"
                    @group="last = `group ${$event?.name ?? 'none'}`"
                />
                <ViewPopover
                    :sheet="false"
                    :table="table"
                    :columns="columns"
                    :sort="[]"
                    :group="null"
                    :filters="filters"
                    :active-filters="1"
                    @apply-filters="last = `filters ${JSON.stringify($event)}`"
                    @reset-filters="last = 'filters reset'"
                />
            </div>
        </section>
        <section data-scene="Columns: a dropdown, a modal, three columns" class="flex flex-col gap-2">
            <p class="text-xs text-muted-foreground">Columns: a dropdown, a modal, three columns</p>
            <div class="@container/list flex min-w-0 flex-wrap items-center gap-2">
                <ColumnManager
                    :columns="columns"
                    :layout="layout"
                    :default-layout="defaults"
                    :measure="() => undefined"
                    :title="'number'"
                    @apply="layout = $event"
                />
                <ColumnManager
                    :columns="columns"
                    :layout="layout"
                    :default-layout="defaults"
                    manager-layout="modal"
                    :manager-columns="2"
                    :measure="() => undefined"
                    @apply="layout = $event"
                />
                <ColumnManager
                    :columns="columns"
                    :layout="layout"
                    :default-layout="defaults"
                    :manager-columns="3"
                    :measure="() => undefined"
                    @apply="layout = $event"
                />
            </div>
        </section>
        <section data-scene="Views: mine and shared" class="flex flex-col gap-2">
            <p class="text-xs text-muted-foreground">Views: mine and shared</p>
            <SavedViewLayout :views="views" url="/admin/orders" @layout="(next) => (layout = next)" />
            <div class="flex min-w-0 items-center gap-2">
                <SavedViewsMenu
                    :views="views"
                    url="/admin/orders?sort=-number"
                    base="/admin/orders"
                    :layout="layout"
                    @apply="(url) => (last = `apply ${url}`)"
                    @layout="(next) => (layout = next)"
                />
            </div>
        </section>
    </div>
</template>
