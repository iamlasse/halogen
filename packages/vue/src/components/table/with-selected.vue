<script setup lang="ts">
import { computed } from 'vue';
import { useRows } from '@/components/table/data-table-cells';
import { useSnapshot } from '@/lib/use-snapshot';

// For an action that reads the selection as it runs, and waits, disabled, for one: it renders as the selection starts
// and ends. The default slot receives whether nothing is selected, and a way to the selected keys.
const { selection } = useRows();
const isEmpty = useSnapshot(selection, ({ keys }) => keys.size === 0);
const keys = () => [...selection.getSnapshot().keys];
const selected = computed(() => ({ isEmpty: isEmpty.value, keys }));
</script>

<template>
    <slot v-bind="selected" />
</template>
