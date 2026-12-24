<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { cn } from '@/lib/cn';

// shortcut: the standalone tip ports, whose trigger is a focusable span, for the values that name themselves through
// it; the table's shared tooltip and popover, and the disabled action's reason, come with the tables' slice.
const {
    text,
    type = 'description',
    class: className,
} = defineProps<{
    text: string;
    // Whether the text names its trigger, which has no name of its own, or describes it.
    type?: 'label' | 'description';
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <Tooltip :type="type">
        <TooltipTrigger>
            <template #render="{ props }">
                <span v-bind="props" tabindex="0" :class="cn('inline-flex cursor-default rounded-sm', className)">
                    <slot />
                </span>
            </template>
        </TooltipTrigger>
        <TooltipContent>{{ text }}</TooltipContent>
    </Tooltip>
</template>
