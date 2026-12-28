<script setup lang="ts">
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <div
        data-slot="empty-content"
        :class="cn('flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance', className)"
    >
        <slot />
    </div>
</template>
