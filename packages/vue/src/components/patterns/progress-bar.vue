<script lang="ts">
import { colorClass, type Color } from '@halogenhq/core';
import type { CSSProperties } from 'vue';

// The registry's indicator is the primary's, so another colour takes its place in the bar alone.
const barStyle = (color?: Color) =>
    color ? ({ '--primary': colorClass(color, 'chart') } as CSSProperties) : undefined;
</script>

<script setup lang="ts">
import Progress from '@/components/ui/progress/progress.vue';
import ProgressTrack from '@/components/ui/progress/progress-track.vue';
import ProgressIndicator from '@/components/ui/progress/progress-indicator.vue';
import { computed } from 'vue';

// A task's progress in percent, or `value` toward `max`: named by `label`, and read as `valueText` where the percentage
// says too little. The bar takes its width from `class`.
const {
    value,
    max,
    label,
    valueText,
    color,
    class: className,
} = defineProps<{
    value: number;
    max?: number;
    label: string;
    valueText?: string;
    color?: Color;
    class?: string;
}>();

const style = computed(() => barStyle(color));
</script>

<template>
    <Progress :value :max :aria-label="label" :get-value-label="valueText === undefined ? undefined : () => valueText">
        <ProgressTrack>
            <ProgressIndicator :style />
        </ProgressTrack>
    </Progress>
</template>
