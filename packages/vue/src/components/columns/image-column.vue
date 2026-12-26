<script setup lang="ts">
import type { ImageColumn } from '@halogenhq/core';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import ImageValue from '@/components/columns/image-value.vue';

// A column's cell asks for images 40 pixels high, where the format sets no size of its own.
const { column, value } = defineProps<ColumnCellProps<ImageColumn>>();
</script>

<template>
    <ImageValue :format="column" :value :size="40" />
</template>
