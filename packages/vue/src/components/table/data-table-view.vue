<script setup lang="ts">
import {
    defaultLayout,
    type Column,
    type FilterValue,
    type SavedViews,
    type SortLevel,
    type Table,
    type TableLayout,
} from '@halogenhq/core';
import { defersFilters } from '@halogenhq/core/filters';
import { defaultLevels, levelParam, sortChoices } from '@halogenhq/core/table';
import { computed, useId } from 'vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';
import { fieldSurface } from '@/components/fields/control-state';
import ColumnManager from '@/components/table/column-manager.vue';
import SavedViewsMenu from '@/components/table/saved-views-menu.vue';
import Button from '@/components/patterns/button.vue';
import FiltersForm from '@/components/filters/table-filters.vue';
import Label from '@/components/ui/label.vue';
import PopoverTitle from '@/components/ui/popover/popover-title.vue';
import Select from '@/components/ui/select/select.vue';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import Separator from '@/components/ui/separator.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// What the View button holds, in a popover or in a bottom sheet on a phone: the sort, the group, the columns the viewer
// shows and the saved views — and, on a narrow list, the filters.
const {
    table,
    columns,
    sort,
    group,
    columnManager,
    savedViews,
    // A narrow list shows its filters here rather than behind a button of their own.
    filters,
} = defineProps<{
    table: Table;
    // The columns that the viewer shows, of which the sortable ones sort the list.
    columns: Column[];
    // In turn.
    sort: SortLevel[];
    group: SortLevel | null;
    // When the table has a column to show or hide.
    columnManager?: {
        layout: TableLayout;
        measure: (id: string) => number | undefined;
        title?: string;
        onApply: (layout: TableLayout) => void;
    };
    // When the panel keeps saved views.
    savedViews?: {
        views: SavedViews;
        url: string;
        base: string;
        layout: TableLayout;
        onApply: (url: string) => void;
        onLayout: (layout: TableLayout) => void;
    };
    filters?: FiltersProps;
}>();

const emit = defineEmits<{
    // As the query string writes it (`-name` descending), or the default sort without one.
    sort: [sort: string | undefined];
    group: [group: SortLevel | null];
    apply: [values: Record<string, FilterValue>];
    reset: [];
    // The filters' form handed its changes over.
    applied: [];
}>();

const t = useTranslator();
const sortable = computed(() => columns.some((column) => column.sortable));

const sortChoice = computed(() => {
    const { choices, value } = sortChoices(columns, sort, defaultLevels(table), t);
    return { choices, value };
});

const groupChoices = computed(() => {
    const levels = (table.groups ?? []).flatMap((spec) =>
        [false, true].map((descending) => ({
            level: { name: spec.name, descending },
            label: t(descending ? 'table.sort.descending' : 'table.sort.ascending', { label: spec.label }),
        })),
    );
    return {
        levels,
        items: [
            { value: '', label: t('table.group.none') },
            ...levels.map(({ level, label }) => ({ value: levelParam(level), label })),
        ],
    };
});

// Each control's label names it.
const sortId = useId();
const groupId = useId();
const filtersHeading = useId();
</script>

<template>
    <div class="flex flex-col gap-4">
        <PopoverTitle class="text-section-title">{{ t('table.view') }}</PopoverTitle>
        <section v-if="filters" :aria-labelledby="filtersHeading" class="flex flex-col gap-3">
            <div class="flex min-h-8 items-center justify-between gap-2">
                <h3 :id="filtersHeading" class="font-medium">{{ t('table.filters.label') }}</h3>
                <Button
                    v-if="Object.keys(filters.values).length > 0"
                    variant="link"
                    size="sm"
                    class="px-0 text-danger-text"
                    @click="emit('reset')"
                >
                    {{ t('table.filters.reset') }}
                </Button>
            </div>
            <!-- The sort, the group and the columns wait for the filters to come; the form says so itself. -->
            <FiltersForm
                v-bind="filters"
                :deferred="defersFilters(filters.table, 'modal')"
                @apply="(values) => emit('apply', values)"
                @applied="emit('applied')"
            />
            <Separator />
        </section>
        <div v-if="sortable" class="flex flex-col gap-2">
            <Label :for="sortId">{{ t('table.sort.label') }}</Label>
            <Select
                :items="sortChoice.choices"
                :value="sortChoice.value"
                @update:value="(next) => emit('sort', next || undefined)"
            >
                <SelectTrigger :id="sortId" :class="cn('w-full', fieldSurface)">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem v-for="item in sortChoice.choices" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div v-if="table.groups?.length" class="flex flex-col gap-2">
            <Label :for="groupId">{{ t('table.group.label') }}</Label>
            <Select
                :items="groupChoices.items"
                :value="group ? levelParam(group) : ''"
                @update:value="
                    (next) =>
                        emit(
                            'group',
                            groupChoices.levels.find(({ level }) => levelParam(level) === next)?.level ?? null,
                        )
                "
            >
                <SelectTrigger :id="groupId" :class="cn('w-full', fieldSurface)">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem v-for="item in groupChoices.items" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div v-if="columnManager || savedViews" class="flex flex-wrap gap-2 [&>:not([popover])]:flex-1">
            <ColumnManager
                v-if="columnManager"
                :columns="table.columns"
                :layout="columnManager.layout"
                :default-layout="defaultLayout(table.columns, table.density ?? undefined)"
                :manager-layout="table.columnManagerLayout ?? undefined"
                :manager-columns="table.columnManagerColumns ?? undefined"
                :measure="columnManager.measure"
                :title="columnManager.title"
                @apply="columnManager.onApply"
            />
            <SavedViewsMenu
                v-if="savedViews"
                :views="savedViews.views"
                :url="savedViews.url"
                :base="savedViews.base"
                :layout="savedViews.layout"
                @apply="savedViews.onApply"
                @layout="savedViews.onLayout"
            />
        </div>
    </div>
</template>
