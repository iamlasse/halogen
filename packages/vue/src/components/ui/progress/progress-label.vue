<script setup lang="ts">
import { ProgressLabel as ProgressLabelPrimitive } from '@ui-sdk/vue/progress';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <ProgressLabelPrimitive :class="cn('text-sm font-medium', className)">
        <slot />
    </ProgressLabelPrimitive>
</template>
