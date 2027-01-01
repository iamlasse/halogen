<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { computed, useId, useSlots } from 'vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { useSharedTips } from './shared-tips';

// A tooltip over a trigger: the trigger that shows it comes in the `trigger` slot, which receives the trigger's own
// props to bind — a button without one — or else the text stands for a value that names itself through a focusable
// span. Inside a shared provider (shared-tips.vue) the tip asks the one shared tooltip instead, and the text sits
// in a hidden span the trigger's aria names.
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

const shared = useSharedTips();
const slots = useSlots();
const id = useId();

// A shared tooltip refers to the trigger that opened it alone, so each one is named or described by its own copy:
// the trigger's own description gives way to the hidden span's.
const reference = computed(() => (type === 'label' ? 'aria-labelledby' : 'aria-describedby'));
const sharedTriggerProps = (props: Record<string, unknown>) => {
    const { 'aria-describedby': described, ...rest } = props;
    return { ...rest, [reference.value]: id };
};

// What the shared tooltip shows: the text, or, where the tip's text is the value it stands over, the function that
// draws it — a payload of nodes must draw afresh on each render.
const payload = () => text ?? slots.text?.() ?? slots.default?.();
</script>

<template>
    <template v-if="shared">
        <TooltipTrigger :controller="shared.tip" :payload="payload">
            <template #render="{ props }">
                <slot name="trigger" :props="sharedTriggerProps(props)" :class="className">
                    <button v-bind="sharedTriggerProps(props)" type="button" :class="className">
                        <slot />
                    </button>
                </slot>
            </template>
        </TooltipTrigger>
        <span :id="id" hidden>
            <slot name="text">{{ text }}<slot v-if="!text" /></slot>
        </span>
    </template>
    <Tooltip v-else :type="type">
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
