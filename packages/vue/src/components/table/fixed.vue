<script setup lang="ts">
import { CELL_PADDING } from '@/components/table/data-table-cells';

// A cell grows to fit its content, so the content of a column of a fixed width is cut at that width.
const { width } = defineProps<{ width: number | undefined }>();
</script>

<template>
    <slot v-if="width === undefined" />
    <div v-else class="truncate" :style="{ maxWidth: `${width - CELL_PADDING}px` }">
        <slot />
    </div>
</template>
