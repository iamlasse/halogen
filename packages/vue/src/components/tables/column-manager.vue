<script lang="ts">
import type { Column, TableLayout } from '@halogenhq/core';

// How much an arrow key in a column's width field changes it, in pixels.
const WIDTH_STEP = 16;

// As many columns as a list shows without a search.
const SEARCHED_FROM = 10;

export type ColumnManagerProps = {
    columns: Column[];
    layout: TableLayout;
    // What Reset returns to.
    defaultLayout: TableLayout;
    // Pinning a column keeps the width it renders at.
    measure: (id: string) => number | undefined;
    // The table keeps the column that names each row after the pinned ones while the viewer doesn't pin it.
    title?: string;
};

// The columns in the table's order, which each change lays out at once. A pinned column keeps its place among the
// pinned ones, and the one that names each row keeps its place while the viewer doesn't pin it.
function withKept(ordered: string[], pinned: string[], kept: string | undefined) {
    if (kept === undefined) return ordered;
    const rest = ordered.filter((name) => name !== kept);
    const at = rest.filter((name) => pinned.includes(name)).length;
    return [...rest.slice(0, at), kept, ...rest.slice(at)];
}
</script>

<script setup lang="ts">
import {
    foldSearch,
    isBlankText,
    MAX_COLUMN_WIDTH,
    MIN_COLUMN_WIDTH,
    orderedColumns,
    sameLayout,
    withMoved,
    withOrder,
    withPinned,
    withVisibility,
    withWidth,
    type TableLayout as Layout,
} from '@halogenhq/core';
import { ArrowDownIcon, ArrowUpIcon, EllipsisVerticalIcon, PinIcon, SearchIcon } from '@lucide/vue';
import { computed, ref, useId } from 'vue';
import { fieldSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import Checkbox from '@/components/ui/checkbox.vue';
import Input from '@/components/ui/input.vue';
import Label from '@/components/ui/label.vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const { columns, layout, defaultLayout, measure, title } = defineProps<ColumnManagerProps>();

const emit = defineEmits<{ change: [layout: Layout] }>();

const t = useTranslator();
const id = useId();
const search = ref('');
const byName = computed(() => new Map(columns.map((column) => [column.name, column])));
const names = computed(() => columns.map((column) => column.name));
const kept = computed(() =>
    title !== undefined && names.value.includes(title) && !layout.pinned.includes(title) ? title : undefined,
);
const ordered = computed(() => withKept(orderedColumns(layout, names.value), layout.pinned, kept.value));
const movable = computed(() => names.value.filter((name) => name !== kept.value));
const wanted = computed(() => foldSearch(search.value.trim()));
const found = computed(() =>
    ordered.value.filter((name) => foldSearch(byName.value.get(name)!.label).includes(wanted.value)),
);
// A drag among the columns that a search found says nothing of the others.
const sorts = computed(() => wanted.value === '' && movable.value.length > 1);
const rows = computed(() =>
    withKept(
        found.value.filter((name) => name !== kept.value),
        layout.pinned,
        found.value.includes(kept.value ?? '') ? kept.value : undefined,
    ).map((name) => {
        const column = byName.value.get(name)!;
        const isPinned = name === kept.value || layout.pinned.includes(name);
        const group = ordered.value.filter(
            (other) => other !== kept.value && layout.pinned.includes(other) === layout.pinned.includes(name),
        );
        const place = group.indexOf(name);
        return {
            name,
            column,
            isPinned,
            isKept: name === kept.value,
            group,
            canMoveUp: place > 0,
            canMoveDown: place >= 0 && place < group.length - 1,
        };
    }),
);
const typedWidths = ref<Record<string, string | null>>({});
const widthOf = (row: (typeof rows.value)[number]) =>
    typedWidths.value[row.name] ??
    (layout.columnSizing[row.name] === undefined ? '' : String(layout.columnSizing[row.name]));
const typeWidth = (row: (typeof rows.value)[number], value: string) => (typedWidths.value[row.name] = value);
const commitWidth = (row: (typeof rows.value)[number]) => {
    const typed = typedWidths.value[row.name];
    if (typed === undefined || typed === null) return;
    const value = Number(typed);
    emit('change', withWidth(layout, row.name, isBlankText(typed) || !Number.isFinite(value) ? undefined : value));
    typedWidths.value[row.name] = null;
};
</script>

<template>
    <section :aria-labelledby="`${id}-heading`" class="flex flex-col gap-2">
        <div class="flex min-h-control-sm items-center justify-between gap-2">
            <h3 :id="`${id}-heading`" class="text-sm font-medium">{{ t('table.columns') }}</h3>
            <Button
                v-if="!sameLayout(layout, defaultLayout, columns)"
                variant="ghost"
                size="sm"
                class="-me-2"
                @click="emit('change', defaultLayout)"
            >
                {{ t('table.layout.reset') }}
            </Button>
        </div>
        <div v-if="columns.length >= SEARCHED_FROM" class="relative">
            <SearchIcon
                aria-hidden="true"
                class="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
                :value="search"
                :aria-label="t('table.layout.search')"
                :placeholder="t('table.layout.search')"
                :class="cn('h-control ps-8', fieldSurface)"
                @update:model-value="(value) => (search = value)"
            />
        </div>
        <p v-if="found.length === 0" role="status" class="py-2 text-sm text-muted-foreground">
            {{ t('table.layout.no_columns') }}
        </p>
        <ul :aria-labelledby="`${id}-heading`" class="-mx-1 flex flex-col">
            <!-- shortcut: a column moves through its options' Move up and Move down until the sortable's drag
            handles port (fields/sortable, which @ui-sdk/vue has no primitive for). -->
            <li
                v-for="row in rows"
                :key="row.name"
                :data-column="row.name"
                class="flex min-h-8 items-center gap-2 rounded-md px-1 has-[label:hover]:bg-inset"
            >
                <span v-if="sorts" class="size-6 shrink-0" />
                <Checkbox
                    :id="`${id}-${row.name}`"
                    :model-value="layout.columnVisibility[row.name] !== false"
                    :disabled="!row.column.toggleable"
                    @update:model-value="
                        (checked) => emit('change', withVisibility(layout, row.name, checked === true))
                    "
                />
                <Label :for="`${id}-${row.name}`" class="min-w-0 flex-1 self-stretch py-1.5 leading-5 font-normal">
                    <span class="truncate">{{ row.column.label }}</span>
                </Label>
                <Tooltip>
                    <TooltipTrigger>
                        <template #render="{ props: triggerProps }">
                            <Button
                                v-bind="triggerProps"
                                variant="ghost"
                                icon-only
                                size="xs"
                                class="relative hit-area"
                                :aria-label="t('table.layout.pin', { label: row.column.label })"
                                :aria-pressed="row.isPinned"
                                :disabled="row.isKept"
                                @click="emit('change', withPinned(layout, row.name, !row.isPinned, measure(row.name)))"
                            >
                                <PinIcon
                                    :class="row.isPinned ? 'text-primary-text' : 'text-muted-foreground'"
                                    aria-hidden="true"
                                />
                            </Button>
                        </template>
                    </TooltipTrigger>
                    <TooltipContent>{{ t('table.layout.pin', { label: row.column.label }) }}</TooltipContent>
                </Tooltip>
                <Popover>
                    <Tooltip type="label">
                        <TooltipTrigger>
                            <template #render="{ props: tooltipProps }">
                                <PopoverTrigger>
                                    <template #render="{ props: popoverProps }">
                                        <Button
                                            v-bind="{ ...tooltipProps, ...popoverProps }"
                                            variant="ghost"
                                            icon-only
                                            size="xs"
                                            class="relative hit-area text-muted-foreground"
                                            :aria-label="t('table.layout.options', { label: row.column.label })"
                                        >
                                            <EllipsisVerticalIcon aria-hidden="true" />
                                        </Button>
                                    </template>
                                </PopoverTrigger>
                            </template>
                        </TooltipTrigger>
                        <TooltipContent>
                            {{ t('table.layout.options', { label: row.column.label }) }}
                        </TooltipContent>
                    </Tooltip>
                    <PopoverContent align="end" :aria-label="row.column.label" class="w-60 gap-3 p-3">
                        <div class="flex flex-col gap-1.5">
                            <Label :for="`${id}-${row.name}-width`">
                                {{ t('table.layout.width', { label: row.column.label }) }}
                            </Label>
                            <Input
                                :id="`${id}-${row.name}-width`"
                                :value="widthOf(row)"
                                type="number"
                                inputmode="numeric"
                                :min="MIN_COLUMN_WIDTH"
                                :max="MAX_COLUMN_WIDTH"
                                :step="WIDTH_STEP"
                                :placeholder="t('table.layout.auto')"
                                :class="cn('h-control', fieldSurface)"
                                @update:model-value="(value) => typeWidth(row, value)"
                                @blur="commitWidth(row)"
                                @keydown="(event) => event.key === 'Enter' && commitWidth(row)"
                            />
                        </div>
                        <div class="flex flex-col gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                class="justify-start"
                                focusable-when-disabled
                                :disabled="!row.canMoveUp"
                                @click="emit('change', withMoved(layout, movable, row.name, -1))"
                            >
                                <ArrowUpIcon aria-hidden="true" />
                                <span class="truncate">
                                    {{ t('table.layout.move_up', { label: row.column.label }) }}
                                </span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                class="justify-start"
                                focusable-when-disabled
                                :disabled="!row.canMoveDown"
                                @click="emit('change', withMoved(layout, movable, row.name, 1))"
                            >
                                <ArrowDownIcon aria-hidden="true" />
                                <span class="truncate">
                                    {{ t('table.layout.move_down', { label: row.column.label }) }}
                                </span>
                            </Button>
                        </div>
                    </PopoverContent>
                </Popover>
            </li>
        </ul>
    </section>
</template>
