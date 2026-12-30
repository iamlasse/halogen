<script setup lang="ts">
import type { Column, ResourceRecord } from '@halogenhq/core';
import { computed, h } from 'vue';
import DataCell from '@/components/table/data-cell.vue';
import { useRows } from '@/components/table/data-table-cells';
import { recordLinkColumn } from '@/components/table/data-table-cells';
import { cn } from '@/lib/cn';

// A card's columns without a place of their own in a columns layout: the one that titles it, a badge, a description
// and the meta line. A column without a place stays off the card, but for the one that titles it and the one that
// holds the link.
const { columns, linkColumn, record } = defineProps<{
    columns: Column[];
    linkColumn: string | undefined;
    record: ResourceRecord;
}>();

const rows = useRows();

const cell = (column: Column, truncate?: boolean) => h(DataCell, { column, value: record[column.name], truncate });

const recordLink = computed(() => recordLinkColumn(rows.linkColumns, record));
const title = computed(
    () => columns.find((column) => column.card === 'title') ?? columns.find(({ name }) => name === linkColumn),
);
// A card's only column titles it, and takes no second place beside or under itself.
const badge = computed(() => columns.find((column) => column !== title.value && column.card === 'badge'));
const description = computed(() => columns.find((column) => column !== title.value && column.card === 'description'));
const meta = computed(() =>
    columns.filter(
        (column) =>
            column !== title.value && (column.card === 'meta' || (column.name === recordLink.value && !column.card)),
    ),
);

// A value without text has no baseline but its bottom edge, which would lift it over its label, so it centres on it.
const WITHOUT_TEXT = new Set<Column['component']>(['IconColumn', 'ImageColumn', 'ToggleColumn', 'CheckboxColumn']);
</script>

<template>
    <template v-if="title || badge">
        <div class="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1">
            <div
                v-if="title"
                :data-column="title.name"
                class="min-w-0 font-medium wrap-break-word [&_*]:max-w-full [&_*]:min-w-0 [&_[data-cell-description]]:line-clamp-1"
            >
                <!-- A word longer than the card breaks at its edge: the cell's inline boxes keep to the title's
                     width rather than to their longest word. -->
                <component :is="cell(title)" />
            </div>
            <div v-if="badge" :data-column="badge.name" class="shrink-0">
                <span class="sr-only">{{ badge.label }}: </span>
                <component :is="cell(badge)" />
            </div>
        </div>
    </template>
    <div v-if="description" :data-column="description.name" class="flex min-w-0 text-muted-foreground">
        <span class="sr-only">{{ description.label }}: </span>
        <component :is="cell(description, true)" />
    </div>
    <dl v-if="meta.length > 0" class="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5 text-small">
        <!-- On the values' first lines, which a value of two lines would leave if its label were centred on it. -->
        <div
            v-for="column in meta"
            :key="column.name"
            :class="
                cn(
                    'flex max-w-full min-w-0 gap-1',
                    WITHOUT_TEXT.has(column.component) ? 'items-center' : 'items-baseline',
                )
            "
        >
            <dt class="shrink-0 text-muted-foreground">{{ column.label }}</dt>
            <!-- The value cuts its own text, so a tooltip's trigger in it keeps its hit area. -->
            <dd :data-column="column.name" class="flex min-w-0">
                <component :is="cell(column, true)" />
            </dd>
        </div>
    </dl>
</template>
