<script setup lang="ts">
import { ProgressTrack as ProgressTrackPrimitive } from '@ui-sdk/vue/progress';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <ProgressTrackPrimitive
        :class="cn('relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted', className)"
    >
        <slot />
    </ProgressTrackPrimitive>
</template>
