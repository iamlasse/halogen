<script lang="ts">
import type { Column, SortLevel, Table, TableLayout } from '@halogenhq/core';
import type { Component } from 'vue';

export type DataTableDisplayProps = {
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
        onChange: (layout: TableLayout) => void;
    };
    // The saved views' menu, on a phone.
    viewsMenu?: Component;
};
</script>

<script setup lang="ts">
import { defaultLayout } from '@halogenhq/core';
import { defaultLevels, levelParam, sortChoices } from '@halogenhq/core/table';
import { computed, ref, useId } from 'vue';
import { useTranslator } from '@/lib/i18n';
import SegmentItem from '@/components/patterns/segment-item.vue';
import Segmented from '@/components/patterns/segmented.vue';
import Select from '@/components/ui/select/select.vue';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import { fieldSurface } from '@/components/fields/control-state';
import ColumnManager from '@/components/tables/column-manager.vue';
import Label from '@/components/ui/label.vue';
import { cn } from '@/lib/cn';

const props = defineProps<DataTableDisplayProps>();

const emit = defineEmits<{
    // As the query string writes it (`-name` descending), or the default sort without one.
    sort: [sort: string | undefined];
    group: [group: SortLevel | null];
}>();

const t = useTranslator();
const sortable = computed(() => props.columns.some((column) => column.sortable));

const sortChoice = computed(() => {
    const { choices, value } = sortChoices(props.columns, props.sort, defaultLevels(props.table), t);
    return { choices, value };
});

const groupItems = computed(() => {
    const levels = (props.table.groups ?? []).flatMap((spec) =>
        [false, true].map((descending) => ({
            level: { name: spec.name, descending },
            label: t(descending ? 'table.sort.descending' : 'table.sort.ascending', { label: spec.label }),
        })),
    );
    return {
        items: [
            { value: '', label: t('table.group.none') },
            ...levels.map(({ level, label }) => ({ value: levelParam(level), label })),
        ],
        levels,
    };
});

import { type TableDensity } from '@halogenhq/core';

const density = ref<TableDensity>(props.columnManager?.layout.density ?? 'compact');

const setDensity = (next: string) => {
    density.value = next as TableDensity;
    props.columnManager?.onChange({ ...props.columnManager.layout, density: density.value });
};

const setId = useId();
const sortId = useId();
const groupId = useId();
</script>

<template>
    <div class="flex flex-col gap-4">
        <h2 class="text-section-title">{{ t('table.display') }}</h2>
        <!-- shortcut: the board's and the calendar's layout switch lands with its slice (P7); no walked table
        offers one yet. -->
        <div v-if="sortable" class="flex flex-col gap-2">
            <Label :for="sortId">{{ t('table.sort.label') }}</Label>
            <Select
                :items="sortChoice.choices"
                :value="sortChoice.value"
                @update:value="(next) => emit('sort', next || undefined)"
            >
                <SelectTrigger
                    :id="sortId"
                    :class="cn('w-full data-[size=default]:h-control data-[size=sm]:h-control-sm', fieldSurface)"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent class="p-1">
                    <SelectItem v-for="item in sortChoice.choices" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div v-if="!!table.groups?.length" class="flex flex-col gap-2">
            <Label :for="groupId">{{ t('table.group.label') }}</Label>
            <Select
                :items="groupItems.items"
                :value="group ? levelParam(group) : ''"
                @update:value="
                    (next) =>
                        emit('group', groupItems.levels.find(({ level }) => levelParam(level) === next)?.level ?? null)
                "
            >
                <SelectTrigger
                    :id="groupId"
                    :class="cn('w-full data-[size=default]:h-control data-[size=sm]:h-control-sm', fieldSurface)"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent class="p-1">
                    <SelectItem v-for="item in groupItems.items" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </div>
        <component :is="viewsMenu" v-if="viewsMenu" />
        <template v-if="columnManager">
            <div class="flex flex-col gap-2">
                <span :id="setId" class="text-sm font-medium">{{ t('table.layout.density') }}</span>
                <Segmented :value="density" :aria-labelledby="setId" @update:value="setDensity">
                    <SegmentItem value="compact">{{ t('table.layout.compact') }}</SegmentItem>
                    <SegmentItem value="comfortable">{{ t('table.layout.comfortable') }}</SegmentItem>
                </Segmented>
            </div>
            <ColumnManager
                :columns="table.columns"
                :layout="columnManager.layout"
                :default-layout="defaultLayout(table.columns, table.density ?? undefined)"
                :measure="columnManager.measure"
                :title="columnManager.title"
                @change="columnManager.onChange"
            />
        </template>
    </div>
</template>

<script lang="ts"></script>
