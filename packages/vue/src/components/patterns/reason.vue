<script setup lang="ts">
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';

// Why a trigger is disabled, which its description says, and a popover that a tap or Enter opens too, since a touch
// screen shows no tooltip. Each reason carries its own popover; a table's shared one comes with the tables' slice.
const { text, container } = defineProps<{
    text: string;
    // Where the popover renders, when a place can't hold it beside its trigger, as a joined group's popup container.
    container?: HTMLElement | null;
}>();

// As long as a tooltip's delay, in milliseconds.
const DELAY = 600;
</script>

<template>
    <Popover open-on-hover :delay="DELAY">
        <PopoverTrigger>
            <template #render="{ props }">
                <slot :props="props" />
            </template>
        </PopoverTrigger>
        <PopoverContent
            side="top"
            class="w-auto max-w-xs px-2 py-1 text-xs"
            initial-focus="none"
            :container="container ?? undefined"
            >{{ text }}</PopoverContent
        >
    </Popover>
</template>
