<script setup lang="ts">
import { ProgressValue as ProgressValuePrimitive } from '@ui-sdk/vue/progress';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <ProgressValuePrimitive :class="cn('ms-auto text-sm text-muted-foreground tabular-nums', className)">
        <slot />
    </ProgressValuePrimitive>
</template>
