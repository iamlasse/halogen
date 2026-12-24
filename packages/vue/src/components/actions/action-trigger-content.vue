<script setup lang="ts">
import { type Action, type ActionView, type ContainerSize, type NavigationBadge } from '@halogenhq/core';
import { LoaderCircleIcon } from '@lucide/vue';
import { computed, type HTMLAttributes } from 'vue';
import ActionCountBadge from '@/components/actions/action-count-badge.vue';
import ActionIcon from '@/components/actions/action-icon.vue';
import { useActionBadge } from '@/lib/use-action-badge';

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

const {
    action,
    view,
    style: triggerStyle,
    label,
    hasIcon = false,
    iconClass,
    running = false,
} = defineProps<{
    action: Action;
    view: ActionView;
    // The action's own style, whose `labeledFrom` hides the label until the container is wide enough.
    style: { iconPosition?: 'before' | 'after'; labeledFrom?: ContainerSize; badge?: NavigationBadge };
    label: string;
    hasIcon?: boolean;
    iconClass?: HTMLAttributes['class'];
    running?: boolean;
}>();

const textClass = computed(() =>
    view === 'iconButton' || !hasIcon
        ? undefined
        : triggerStyle.labeledFrom
          ? LABELED_FROM[triggerStyle.labeledFrom]
          : undefined,
);

const inline = computed(() => view !== 'iconButton');

// A badge that loads after the page has the room of two digits from the start, so the trigger keeps its width as it
// comes: `undefined` while it loads, `null` when the action carries none.
const loaded = useActionBadge(() => action);
</script>

<template>
    <template v-if="triggerStyle.iconPosition === 'after'">
        <span v-if="inline" :class="textClass">{{ label }}</span>
        <LoaderCircleIcon v-if="running" class="animate-spin" />
        <ActionIcon v-else-if="hasIcon" :action :class="iconClass" />
    </template>
    <template v-else>
        <LoaderCircleIcon v-if="running" class="animate-spin" />
        <ActionIcon v-else-if="hasIcon" :action :class="iconClass" />
        <span v-if="inline" :class="textClass">{{ label }}</span>
    </template>
    <!-- The action's own count, which loads. -->
    <template v-if="action.countBadge">
        <ActionCountBadge v-if="loaded" :badge="loaded" :inline="inline" :class="inline && 'min-w-6'" />
        <span v-else-if="loaded === undefined && inline" aria-hidden="true" class="h-4 w-6" />
    </template>
    <ActionCountBadge v-else-if="triggerStyle.badge" :badge="triggerStyle.badge" :inline="inline" />
</template>
