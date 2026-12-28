<script setup lang="ts">
import type { Column, ColumnLayout, ResponsiveCount } from '@halogenhq/core';
import { gridColumns } from '@halogenhq/core/grid';
import RecordCard from '@/components/table/record-card.vue';
import type { RowState } from '@/components/table/data-table-cells';
import GridLayout from '@/components/fields/grid.vue';
import { cn } from '@/lib/cn';

// A list's records as cards, in place of the table's rows.
const { label, cards, grid, loading, columns, layout, linkColumn, selectable } = defineProps<{
    label: string;
    cards: RowState[];
    grid?: ResponsiveCount | null;
    loading: boolean;
    columns: Column[];
    layout: ColumnLayout[] | undefined;
    linkColumn: string | undefined;
    selectable: boolean;
}>();

const ONE_COLUMN: ResponsiveCount = { default: 1 };
</script>

<template>
    <GridLayout
        :columns="gridColumns(grid ?? ONE_COLUMN)"
        v-bind="{ role: 'list', 'aria-label': label, 'aria-busy': loading }"
        :class="cn('gap-2', loading && 'opacity-60 transition-opacity duration-(--duration-fast)')"
    >
        <RecordCard
            v-for="state in cards"
            :key="state.key"
            :state="state"
            :columns="columns"
            :layout="layout"
            :link-column="linkColumn"
            :selectable="selectable"
        />
    </GridLayout>
</template>
