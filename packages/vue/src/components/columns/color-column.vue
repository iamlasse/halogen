<script setup lang="ts">
import { colorsOf, type ColorColumn } from '@halogenhq/core';
import { computed } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import ColorSwatches from '@/components/columns/color-swatches.vue';
import Placeholder from '@/components/columns/placeholder.vue';
import CopyButton from '@/components/copy-button.vue';

const { column, value } = defineProps<ColumnCellProps<ColorColumn>>();

const colors = computed(() => colorsOf(value));
</script>

<template>
    <Placeholder v-if="!colors.length" />
    <span v-else class="inline-flex items-center gap-1.5">
        <ColorSwatches :colors :wrap="column.wrap" />
        <CopyButton v-if="column.copyable" :label="column.label" :value="colors" />
    </span>
</template>
