<script setup lang="ts">
import type { Alignment, Column, ColumnLayout, ContainerSize, ResourceRecord } from '@halogenhq/core';
import { computed } from 'vue';
import DataCell from '@/components/table/data-cell.vue';
import CardPanel from '@/components/table/card-panel.vue';
import { cn } from '@/lib/cn';

// A columns layout's part of a card: a column, or a split, a stack or a panel of them, named for what react's
// renderer draws. The component recurses by its own name.
const { part, columns, record } = defineProps<{
    part: ColumnLayout;
    columns: Map<string, Column>;
    record: ResourceRecord;
}>();

const SPLIT_FROM: Record<ContainerSize, string> = {
    xs: 'flex-col @xs:flex-row @xs:items-center',
    sm: 'flex-col @sm:flex-row @sm:items-center',
    md: 'flex-col @md:flex-row @md:items-center',
    lg: 'flex-col @lg:flex-row @lg:items-center',
    xl: 'flex-col @xl:flex-row @xl:items-center',
    '2xl': 'flex-col @2xl:flex-row @2xl:items-center',
    '3xl': 'flex-col @3xl:flex-row @3xl:items-center',
    '4xl': 'flex-col @4xl:flex-row @4xl:items-center',
    '5xl': 'flex-col @5xl:flex-row @5xl:items-center',
    '6xl': 'flex-col @6xl:flex-row @6xl:items-center',
    '7xl': 'flex-col @7xl:flex-row @7xl:items-center',
};

const STACK_ALIGNMENTS: Record<Alignment, string> = {
    start: 'items-start text-start',
    center: 'items-center text-center',
    end: 'items-end text-end',
};

// A column that grows, a stack or a panel takes the room that the other parts leave.
const growOf = (component: ColumnLayout) =>
    component.type !== 'column' || columns.get(component.name)?.grow ? 'flex-1' : 'shrink-0';

const own = computed(() => columns.get(part.type === 'column' ? part.name : ''));
</script>

<template>
    <template v-if="part.type === 'column'">
        <div v-if="own" :data-column="own.name" class="min-w-0">
            <span class="sr-only">{{ own.label }}: </span>
            <DataCell :column="own" :value="record[own.name]" />
        </div>
    </template>
    <div
        v-else-if="part.type === 'split'"
        :class="cn('flex gap-3', part.from ? SPLIT_FROM[part.from] : 'flex-row items-center')"
    >
        <div v-for="(component, index) in part.components" :key="index" :class="cn('min-w-0', growOf(component))">
            <CardPart :part="component" :columns="columns" :record="record" />
        </div>
    </div>
    <div
        v-else-if="part.type === 'stack'"
        :class="cn('flex flex-col gap-1', STACK_ALIGNMENTS[part.alignment ?? 'start'])"
    >
        <div v-for="(component, index) in part.components" :key="index" class="min-w-0">
            <CardPart :part="component" :columns="columns" :record="record" />
        </div>
    </div>
    <CardPanel
        v-else-if="part.type === 'panel'"
        :collapsible="part.collapsible === true"
        :collapsed="part.collapsed === true"
    >
        <div v-for="(component, index) in part.components" :key="index" class="min-w-0">
            <CardPart :part="component" :columns="columns" :record="record" />
        </div>
    </CardPanel>
</template>
