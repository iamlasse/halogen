<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

// A region with nothing in it, which its icon, title and description name, and whose actions sit under them.
const { titleAs = 'h2', class: className } = defineProps<{
    icon?: boolean;
    title: string;
    // `p` where a heading names the region already.
    titleAs?: 'h2' | 'p';
    description?: string;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <div data-halogen-empty-state="" :class="cn('empty-state', className)">
        <div v-if="icon" data-empty-state-icon="" aria-hidden="true">
            <slot name="icon" />
        </div>
        <div>
            <component :is="titleAs" class="text-section-title">{{ title }}</component>
            <p v-if="description" class="max-w-md text-sm text-pretty text-muted-foreground">{{ description }}</p>
        </div>
        <div v-if="$slots.actions" class="flex flex-wrap justify-center gap-2">
            <slot name="actions" />
        </div>
    </div>
</template>
