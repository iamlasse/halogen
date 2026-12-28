<script setup lang="ts">
import type { Component, VNode } from 'vue';
import { cn } from '@/lib/cn';
import Empty from '@/components/ui/empty/empty.vue';
import EmptyContent from '@/components/ui/empty/empty-content.vue';
import EmptyDescription from '@/components/ui/empty/empty-description.vue';
import EmptyHeader from '@/components/ui/empty/empty-header.vue';
import EmptyMedia from '@/components/ui/empty/empty-media.vue';
import EmptyTitle from '@/components/ui/empty/empty-title.vue';

// A region with nothing in it, which its icon, title and description name, and whose actions sit under them.
const {
    size,
    icon = false,
    titleAs = 'h2',
    class: className,
} = defineProps<{
    // `compact` in a small region, such as a side panel or a widget.
    size?: 'compact';
    // The region's icon: a node, or true for the #icon slot's.
    icon?: boolean | VNode | Component;
    title: VNode | string;
    // `p` where a heading names the region already.
    titleAs?: 'h2' | 'h3' | 'p';
    description?: VNode | string;
    class?: string;
}>();
</script>

<template>
    <Empty data-halogen-empty-state="" :class="cn(size !== 'compact' && 'py-12', className)">
        <EmptyHeader>
            <EmptyMedia v-if="icon" variant="icon" aria-hidden="true">
                <slot name="icon">
                    <component :is="icon" v-if="typeof icon !== 'boolean'" />
                </slot>
            </EmptyMedia>
            <EmptyTitle>
                <component :is="titleAs">{{ title }}</component>
            </EmptyTitle>
            <EmptyDescription v-if="description">{{ description }}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent v-if="$slots.actions" class="flex-row flex-wrap justify-center">
            <slot name="actions" />
        </EmptyContent>
        <slot />
    </Empty>
</template>
