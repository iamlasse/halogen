<script setup lang="ts">
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <div data-slot="empty-header" :class="cn('flex max-w-sm flex-col items-center gap-2', className)">
        <slot />
    </div>
</template>
