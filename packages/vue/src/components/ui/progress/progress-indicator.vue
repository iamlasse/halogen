<script setup lang="ts">
import { ProgressIndicator as ProgressIndicatorPrimitive } from '@ui-sdk/vue/progress';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <ProgressIndicatorPrimitive :class="cn('h-full bg-primary transition-all', className)" />
</template>
