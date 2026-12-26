<script setup lang="ts">
import { Fragment, h, type VNode } from 'vue';
import { useRow, useRows } from '@/components/table/data-table-cells';

// The row's way to expand, as the rows' context draws it for it.
const rows = useRows();
const row = useRow();
const draw = (): VNode | null => {
    const drawn = rows.expandToggle(row);
    return Array.isArray(drawn) ? h(Fragment, null, drawn) : (drawn ?? null);
};
</script>

<template>
    <component :is="draw()" />
</template>
