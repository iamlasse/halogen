<script setup lang="ts">
import { Progress as ProgressRoot } from '@ui-sdk/vue/progress';
import { cn } from '@/lib/cn';
import ProgressTrack from '@/components/ui/progress/progress-track.vue';
import ProgressIndicator from '@/components/ui/progress/progress-indicator.vue';

const {
    value,
    max,
    class: className,
} = defineProps<{
    value: number;
    max?: number;
    class?: string;
}>();
</script>

<template>
    <ProgressRoot :value :max :class="cn('flex flex-wrap gap-3', className)">
        <slot />
        <ProgressTrack>
            <ProgressIndicator />
        </ProgressTrack>
    </ProgressRoot>
</template>
