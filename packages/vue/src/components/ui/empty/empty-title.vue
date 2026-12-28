<script setup lang="ts">
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <div data-slot="empty-title" :class="cn('text-sm font-medium tracking-tight', className)">
        <slot />
    </div>
</template>
