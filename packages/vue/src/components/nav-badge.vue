<script setup lang="ts">
import { colorClass, type NavigationBadge } from '@halogenhq/core';
import type { HTMLAttributes } from 'vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { cn } from '@/lib/cn';

// A navigation item's count outside the sidebar's own badge: in a menu, the top navigation or a sub-navigation. What
// the count counts is its tooltip, which assistive technology reads with the item.
const {
    badge,
    id,
    class: className,
} = defineProps<{
    badge: NavigationBadge;
    id?: string;
    class?: HTMLAttributes['class'];
}>();

// The count takes the colour's text on the muted shades, where a tint would sit badly.
const tone =
    badge.color && badge.color !== 'primary' && badge.color !== 'gray'
        ? colorClass(badge.color, 'text')
        : 'text-muted-foreground';
</script>

<template>
    <span :id :class="cn('text-xs font-medium tabular-nums', tone, className)">
        <Tooltip v-if="badge.tooltip">
            <TooltipTrigger>
                <template #render="{ props }">
                    <span v-bind="props" class="pointer-events-auto">
                        {{ badge.label }}
                        <span class="sr-only">{{ badge.tooltip }}</span>
                    </span>
                </template>
            </TooltipTrigger>
            <TooltipContent side="inline-end">{{ badge.tooltip }}</TooltipContent>
        </Tooltip>
        <template v-else>{{ badge.label }}</template>
    </span>
</template>
