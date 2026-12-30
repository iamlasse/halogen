<script setup lang="ts">
import type { Column, FilterValue, SavedViews, SortLevel, Table, TableLayout } from '@halogenhq/core';
import { FilterIcon, Settings2Icon } from '@lucide/vue';
import { ref } from 'vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';
import { controlSurface } from '@/components/fields/control-state';
import { lazyExport } from '@/lib/lazy';
import Skeleton from '@/components/ui/skeleton.vue';
import Button from '@/components/ui/button.vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';
import Suspense from '@/components/suspense.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// What the View button opens, the sort, the group, the column manager and the saved views, with the filters on a narrow
// list, loads as it first opens.
const DataTableView = lazyExport(() => import('@/components/table/data-table-view.vue'), 'default');

// A phone's window shows it as a bottom sheet.
const {
    sheet,
    table,
    columns,
    sort,
    group,
    columnManager,
    savedViews,
    // A narrow list's View button holds the filters too, and counts those that apply.
    filters,
    activeFilters = 0,
    class: className,
} = defineProps<{
    sheet: boolean;
    table: Table;
    columns: Column[];
    sort: SortLevel[];
    group: SortLevel | null;
    columnManager?: {
        layout: TableLayout;
        measure: (id: string) => number | undefined;
        title?: string;
        onApply: (layout: TableLayout) => void;
    };
    savedViews?: {
        views: SavedViews;
        url: string;
        base: string;
        layout: TableLayout;
        onApply: (url: string) => void;
        onLayout: (layout: TableLayout) => void;
    };
    filters?: FiltersProps;
    activeFilters?: number;
    class?: string;
}>();

const emit = defineEmits<{
    sort: [sort: string | undefined];
    group: [group: SortLevel | null];
    apply: [url: string];
    layout: [layout: TableLayout];
    'apply-filters': [values: Record<string, FilterValue>];
    'reset-filters': [];
}>();

const t = useTranslator();
const open = ref(false);
</script>

<template>
    <Popover :open="open" :presentation="sheet ? 'sheet' : 'popover'" @update:open="(next) => (open = next)">
        <PopoverTrigger>
            <template #render="{ props }">
                <!-- The registry's outline button on the control's surface, as react's View button. -->
                <Button v-bind="props" variant="outline" :class="cn('h-control', controlSurface, className)">
                    <Settings2Icon aria-hidden="true" />
                    {{ t('table.views.label') }}
                    <!-- The count is the filters', which the funnel says, as the wide list's Filters button does. -->
                    <template v-if="activeFilters > 0">
                        <span
                            class="inline-flex items-center gap-0.5 font-medium text-muted-foreground tabular-nums"
                            aria-hidden="true"
                        >
                            <AliasedIcon alias="tablesFiltersTriggerButton" :fallback="FilterIcon" />
                            {{ activeFilters }}
                        </span>
                        <span class="sr-only">{{ t('table.filters.active', { count: activeFilters }) }}</span>
                    </template>
                </Button>
            </template>
        </PopoverTrigger>
        <PopoverContent align="end" class="responsive-dialog w-80 max-w-(--available-width) p-4">
            <Suspense>
                <template #fallback><Skeleton aria-hidden="true" class="h-32 w-full" /></template>
                <DataTableView
                    :table="table"
                    :columns="columns"
                    :sort="sort"
                    :group="group"
                    :column-manager="columnManager"
                    :saved-views="savedViews"
                    :filters="filters"
                    @sort="emit('sort', $event)"
                    @group="emit('group', $event)"
                    @apply="emit('apply-filters', $event)"
                    @reset="emit('reset-filters')"
                    @applied="open = false"
                />
            </Suspense>
        </PopoverContent>
    </Popover>
</template>
