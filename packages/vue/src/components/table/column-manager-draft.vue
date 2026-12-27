<script setup lang="ts">
import {
    isBlankText,
    MAX_COLUMN_WIDTH,
    MIN_COLUMN_WIDTH,
    orderedColumns,
    withMoved,
    withPinned,
    withVisibility,
    withWidth,
    type Column,
    type TableDensity,
    type TableLayout,
} from '@halogenhq/core';
import { ArrowDownIcon, ArrowUpIcon, PinIcon } from '@lucide/vue';
import { computed, ref, useId } from 'vue';
import { fieldSurface } from '@/components/fields/control-state';
import Tip from '@/components/patterns/tip.vue';
import Button from '@/components/patterns/button.vue';
import Checkbox from '@/components/ui/checkbox.vue';
import Input from '@/components/ui/input.vue';
import Label from '@/components/ui/label.vue';
import ToggleGroup from '@/components/ui/toggle-group/toggle-group.vue';
import ToggleGroupItem from '@/components/ui/toggle-group/toggle-group-item.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// How much an arrow key in a column's width field changes it, in pixels.
const WIDTH_STEP = 16;

// As the manager lays a list out: each column shown or hidden, as wide as the viewer sets it, pinned or in order, and
// how dense the rows are.
const {
    columns,
    draft,
    gridColumns = 1,
    measure,
    title,
    onChange,
} = defineProps<{
    columns: Column[];
    draft: TableLayout;
    gridColumns?: number;
    // Pinning a column keeps the width it renders at.
    measure: (id: string) => number | undefined;
    // The table keeps the column that names each row after the pinned ones while the viewer doesn't pin it.
    title?: string;
    onChange: (layout: TableLayout) => void;
}>();

const t = useTranslator();
const id = useId();
const names = computed(() => columns.map((column) => column.name));
const byName = computed(() => new Map(columns.map((column) => [column.name, column])));
const kept = computed(() =>
    title !== undefined && names.value.includes(title) && !draft.pinned.includes(title) ? title : undefined,
);
const ordered = computed(() => withKept(orderedColumns(draft, names.value), draft.pinned, kept.value));
const movable = computed(() => names.value.filter((name) => name !== kept.value));

const rows = computed(() =>
    ordered.value.map((name, index) => {
        const column = byName.value.get(name)!;
        const isKept = name === kept.value;
        const pinned = isKept || draft.pinned.includes(name);
        // A pinned column moves among the pinned ones, and any other among the rest.
        const group = ordered.value.filter(
            (other) => other !== kept.value && draft.pinned.includes(other) === draft.pinned.includes(name),
        );
        const place = group.indexOf(name);
        return { name, index, column, isKept, pinned, first: place === 0, last: place === group.length - 1 };
    }),
);

const setDensity = ([next]: string[]) => onChange({ ...draft, density: next as TableDensity });

// What the width fields hold between keystrokes; an empty field gives the column its own width again.
const typed = ref<Record<string, string | null>>({});
const shownWidth = (name: string) =>
    typed.value[name] ?? (draft.columnSizing[name] === undefined ? '' : String(draft.columnSizing[name]));
const commitWidth = (name: string) => {
    const held = typed.value[name];
    if (held === undefined || held === null) return;
    const value = Number(held);
    onChange(withWidth(draft, name, isBlankText(held) || !Number.isFinite(value) ? undefined : value));
    typed.value[name] = null;
};
</script>

<template>
    <div class="flex flex-col gap-3">
        <ul :class="cn('grid gap-x-6 gap-y-1', GRID_COLUMNS[gridColumns])" :aria-label="t('table.columns')">
            <li v-for="row in rows" :key="row.name" :data-column="row.name" class="flex items-center gap-2">
                <Checkbox
                    :id="`${id}-${row.index}`"
                    :checked="draft.columnVisibility[row.name] !== false"
                    :disabled="!row.column.toggleable"
                    @checked-change="(checked) => onChange(withVisibility(draft, row.name, checked === true))"
                />
                <Label :for="`${id}-${row.index}`" class="min-w-0 flex-1 truncate font-normal">
                    {{ row.column.label }}
                </Label>
                <Input
                    type="number"
                    inputmode="numeric"
                    :min="MIN_COLUMN_WIDTH"
                    :max="MAX_COLUMN_WIDTH"
                    :step="WIDTH_STEP"
                    :aria-label="t('table.layout.width', { label: row.column.label })"
                    :placeholder="t('table.layout.auto')"
                    :model-value="shownWidth(row.name)"
                    :class="cn('h-control-sm w-20 px-2 text-xs', fieldSurface)"
                    @update:model-value="(value) => (typed[row.name] = value)"
                    @blur="commitWidth(row.name)"
                    @keydown="(event) => event.key === 'Enter' && commitWidth(row.name)"
                />
                <!-- Disabled ones keep the focus, so that their tip shows. -->
                <Tip type="label" :text="t('table.layout.pin', { label: row.column.label })">
                    <template #trigger="{ props }">
                        <Button
                            v-bind="props"
                            variant="ghost"
                            icon-only
                            size="sm"
                            :aria-pressed="row.pinned"
                            :disabled="row.isKept"
                            focusable-when-disabled
                            @click="onChange(withPinned(draft, row.name, !row.pinned, measure(row.name)))"
                        >
                            <PinIcon :class="row.pinned ? 'text-primary-text' : 'text-muted-foreground'" />
                        </Button>
                    </template>
                </Tip>
                <Tip type="label" :text="t('table.layout.move_up', { label: row.column.label })">
                    <template #trigger="{ props }">
                        <Button
                            v-bind="props"
                            variant="ghost"
                            icon-only
                            size="sm"
                            :disabled="row.isKept || row.first"
                            focusable-when-disabled
                            @click="onChange(withMoved(draft, movable, row.name, -1))"
                        >
                            <ArrowUpIcon />
                        </Button>
                    </template>
                </Tip>
                <Tip type="label" :text="t('table.layout.move_down', { label: row.column.label })">
                    <template #trigger="{ props }">
                        <Button
                            v-bind="props"
                            variant="ghost"
                            icon-only
                            size="sm"
                            :disabled="row.isKept || row.last"
                            focusable-when-disabled
                            @click="onChange(withMoved(draft, movable, row.name, 1))"
                        >
                            <ArrowDownIcon />
                        </Button>
                    </template>
                </Tip>
            </li>
        </ul>
        <ToggleGroup
            :aria-label="t('table.layout.density')"
            variant="outline"
            size="sm"
            :spacing="0"
            :deselectable="false"
            :value="[draft.density]"
            @update:value="setDensity"
        >
            <ToggleGroupItem value="compact">{{ t('table.layout.compact') }}</ToggleGroupItem>
            <ToggleGroupItem value="comfortable">{{ t('table.layout.comfortable') }}</ToggleGroupItem>
        </ToggleGroup>
    </div>
</template>

<script lang="ts">
const GRID_COLUMNS: Record<number, string> = {
    1: '',
    2: '@xl:grid-cols-2',
    3: '@xl:grid-cols-2 @4xl:grid-cols-3',
    4: '@xl:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4',
};

// A pinned column keeps its place among the pinned ones, and the one that names each row keeps its place while the
// viewer doesn't pin it.
function withKept(ordered: string[], pinned: string[], kept: string | undefined) {
    if (kept === undefined) return ordered;
    const rest = ordered.filter((name) => name !== kept);
    const at = rest.filter((name) => pinned.includes(name)).length;
    return [...rest.slice(0, at), kept, ...rest.slice(at)];
}
</script>
