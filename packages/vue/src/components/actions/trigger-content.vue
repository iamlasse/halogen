<script setup lang="ts">
import type { ActionView, ContainerSize, NavigationBadge } from '@halogenhq/core';
import { LoaderCircleIcon } from '@lucide/vue';
import ActionCountBadge from '@/components/actions/action-count-badge.vue';
import { cn } from '@/lib/cn';

// Whole class names, so that Tailwind finds them.
const LABELED_FROM: Record<ContainerSize, string> = {
    xs: 'hidden @xs:inline',
    sm: 'hidden @sm:inline',
    md: 'hidden @md:inline',
    lg: 'hidden @lg:inline',
    xl: 'hidden @xl:inline',
    '2xl': 'hidden @2xl:inline',
    '3xl': 'hidden @3xl:inline',
    '4xl': 'hidden @4xl:inline',
    '5xl': 'hidden @5xl:inline',
    '6xl': 'hidden @6xl:inline',
    '7xl': 'hidden @7xl:inline',
};

// What a trigger shows: its icon (`icon` slot) and its label by the style's order, the label hidden until the
// container is wide enough where the style says, then its count (`badge` slot, or the style's own).
const {
    view,
    style,
    label,
    running = false,
} = defineProps<{
    view: ActionView;
    style: { iconPosition?: 'before' | 'after'; labeledFrom?: ContainerSize; badge?: NavigationBadge };
    label: string;
    running?: boolean;
}>();
</script>

<template>
    <template v-if="style.iconPosition === 'after'">
        <span v-if="view !== 'iconButton'" :class="style.labeledFrom && $slots.icon && LABELED_FROM[style.labeledFrom]">
            {{ label }}
        </span>
        <LoaderCircleIcon v-if="running" class="animate-spin" />
        <slot v-else name="icon" />
    </template>
    <template v-else>
        <LoaderCircleIcon v-if="running" class="animate-spin" />
        <slot v-else name="icon" />
        <span v-if="view !== 'iconButton'" :class="style.labeledFrom && $slots.icon && LABELED_FROM[style.labeledFrom]">
            {{ label }}
        </span>
    </template>
    <slot name="badge">
        <ActionCountBadge v-if="style.badge" :badge="style.badge" :inline="view !== 'iconButton'" />
    </slot>
</template>
