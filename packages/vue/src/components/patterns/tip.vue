<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';

// A tooltip over a trigger: the trigger that shows it comes in the `trigger` slot, which receives the trigger's own
// props to bind — a button without one — or else the text stands for a value that names itself through a focusable
// span. The table's shared tooltip comes with the tables' slice.
const {
    text,
    type = 'description',
    class: className,
    container,
} = defineProps<{
    // What the tip says, which its `text` slot may show as the value the trigger draws instead.
    text?: string;
    // Whether the text names its trigger, which has no name of its own, or describes it.
    type?: 'label' | 'description';
    class?: HTMLAttributes['class'];
    // Where the tip renders, when a place can't hold it beside its trigger, as a joined group's popup container.
    container?: HTMLElement | null;
}>();
</script>

<template>
    <Tooltip :type="type">
        <TooltipTrigger>
            <template #render="{ props }">
                <slot name="trigger" :props="props" :class="className">
                    <!-- The trigger's own element is a button, as react's `renderElement('button', …)` draws when no
                    `render` comes in; it carries the caller's classes and nothing of the pattern's. -->
                    <button v-bind="props" type="button" :class="className">
                        <slot />
                    </button>
                </slot>
            </template>
        </TooltipTrigger>
        <!-- What the tip says, as a text or, where the trigger shows a formatted value, as the same value (`text` slot). -->
        <TooltipContent :container="container ?? undefined">
            <slot name="text">{{ text }}</slot>
        </TooltipContent>
    </Tooltip>
</template>
