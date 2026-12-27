<script lang="ts">
// A list's heading sits under the embedding page's own headings.
export type HeadingLevel = 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
</script>

<script setup lang="ts">
import type { Resource, SavedViews, TableLayout } from '@halogenhq/core';
import { defineAsyncComponent, inject, ref } from 'vue';
import RenderHook from '@/components/render-hook.vue';
import Suspense from '@/components/suspense.vue';
import { TAB_COUNTS } from '@/components/table/late-props';
import Tabs from '@/components/ui/tabs/tabs.vue';
import TabsContent from '@/components/ui/tabs/tabs-content.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// A list's tabs load with the first list that has them.
const DataTableTabs = defineAsyncComponent<typeof import('./data-table-tabs.vue')>(
    () => import('./data-table-tabs.vue'),
);
// The saved views' code, which lays the columns out as the user's default view does, loads with a list that keeps them.
const SavedViewLayout = defineAsyncComponent(() =>
    import('./saved-views-menu').then((module) => module.SavedViewLayout),
);

// A list's region: its heading, its tabs and its filters' sidebar around it, with a column's gap between what it holds.
const {
    resource,
    embedded,
    headingLevel = 'h2',
    savedViews,
    url,
    // The query's tab, or the table's default, or its first.
    tab,
    // A sidebar of filters, on its side of the list.
    sidebar = null,
} = defineProps<{
    resource: Resource;
    embedded: boolean;
    headingLevel?: HeadingLevel;
    savedViews: SavedViews | null | undefined;
    url: string;
    tab: string | undefined;
    // What the sidebar holds comes through the `sidebar` slot.
    sidebar?: { side: 'start' | 'end' } | null;
}>();

const emit = defineEmits<{
    layout: [layout: TableLayout];
    tab: [name: string];
}>();

const t = useTranslator();
const heading = resource.table.heading;
const tabs = resource.table.tabs ?? [];
// A list's tab counts, which its page brings after its rows.
const counts = inject(TAB_COUNTS, ref(undefined));
</script>

<template>
    <div data-halogen-table="" class="@container/list flex min-w-0 flex-col gap-4">
        <Suspense v-if="savedViews">
            <SavedViewLayout :views="savedViews" :url="url" @layout="emit('layout', $event)" />
        </Suspense>
        <div v-if="heading || resource.table.description" class="flex flex-col gap-1">
            <component :is="headingLevel" v-if="heading" class="font-medium">{{ heading }}</component>
            <p v-if="resource.table.description" class="text-sm text-muted-foreground">
                {{ resource.table.description }}
            </p>
        </div>
        <RenderHook v-if="!embedded" hook="listRecordsTabsStart" />
        <!-- The URL's tab is the tabs' value, which a visit changes. -->
        <Tabs
            v-if="tabs.length > 0 && tab !== undefined"
            :value="tab"
            class="gap-4"
            @update:value="(name) => name !== null && emit('tab', name)"
        >
            <Suspense>
                <template #fallback>
                    <Skeleton aria-hidden="true" class="h-9 w-64 max-w-full pointer-coarse:h-13.25" />
                </template>
                <DataTableTabs
                    :tabs="tabs"
                    :active="tab"
                    :counts="counts"
                    :count-limit="resource.table.countLimit"
                    :label="resource.navigationLabel"
                />
            </Suspense>
            <RenderHook v-if="!embedded" hook="listRecordsTabsEnd" />
            <TabsContent :value="tab" class="flex flex-col">
                <div :class="cn('flex min-w-0 flex-col gap-4', sidebar && '@4xl/list:flex-row @4xl/list:items-start')">
                    <aside
                        v-if="sidebar"
                        :aria-label="t('table.filters.label')"
                        :class="cn('hidden w-aside shrink-0 @4xl/list:block', sidebar.side === 'end' && 'order-last')"
                    >
                        <slot name="sidebar" />
                    </aside>
                    <div class="flex min-w-0 flex-1 flex-col gap-4"><slot /></div>
                </div>
            </TabsContent>
        </Tabs>
        <template v-else>
            <RenderHook v-if="!embedded" hook="listRecordsTabsEnd" />
            <div :class="cn('flex min-w-0 flex-col gap-4', sidebar && '@4xl/list:flex-row @4xl/list:items-start')">
                <aside
                    v-if="sidebar"
                    :aria-label="t('table.filters.label')"
                    :class="cn('hidden w-aside shrink-0 @4xl/list:block', sidebar.side === 'end' && 'order-last')"
                >
                    <slot name="sidebar" />
                </aside>
                <div class="flex min-w-0 flex-1 flex-col gap-4"><slot /></div>
            </div>
        </template>
        <!-- The modals of the rows' actions and previews. -->
        <slot name="modals" />
    </div>
</template>
