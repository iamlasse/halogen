<script setup lang="ts">
import { Progress, ProgressIndicator, ProgressTrack } from '@ui-sdk/vue/progress';

// A thin bar of a task's progress, from 0 to 100, on UI SDK's Progress: named by `label`, and read as `valueText`
// where the percentage says too little. The indicator sets its own width; the bar takes its width from `class`.
const {
    value,
    label,
    valueText,
    class: className,
} = defineProps<{
    value: number;
    label: string;
    valueText?: string;
    class?: string;
}>();
</script>

<template>
    <Progress
        :value="value"
        :aria-label="label"
        :get-value-label="valueText === undefined ? undefined : () => valueText"
        :class="className"
    >
        <ProgressTrack class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <ProgressIndicator class="h-full bg-primary transition-all duration-(--duration-fast)" />
        </ProgressTrack>
    </Progress>
</template>
