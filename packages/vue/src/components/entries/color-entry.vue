<script setup lang="ts">
import { colorsOf, type ColorEntry } from '@halogenhq/core';
import { computed } from 'vue';
import ColorSwatches from '@/components/columns/color-swatches.vue';

// The colors of a record's value, each swatch named by its text.
const { component, value } = defineProps<{ component: ColorEntry; value: unknown }>();

const colors = computed(() => colorsOf(value));
</script>

<template>
    <p v-if="!colors.length" class="text-sm text-muted-foreground">{{ component.placeholder ?? '—' }}</p>
    <div v-else class="flex text-foreground">
        <ColorSwatches :colors="colors" :wrap="component.wrap" />
    </div>
</template>
