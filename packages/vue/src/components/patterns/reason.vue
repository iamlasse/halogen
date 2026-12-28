<script setup lang="ts">
import { useId } from 'vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';
import { useSharedTips } from './shared-tips';

// Why a trigger is disabled, which its description says, and a popover that a tap or Enter opens too, since a touch
// screen shows no tooltip. Inside a shared provider the reason asks the one shared popover; alone it carries its own.
const { text, container } = defineProps<{
    text: string;
    // Where the popover renders, when a place can't hold it beside its trigger, as a joined group's popup container.
    container?: HTMLElement | null;
}>();

const shared = useSharedTips();
const id = useId();

// As long as a tooltip's delay, in milliseconds.
const DELAY = 600;
</script>

<template>
    <template v-if="shared">
        <PopoverTrigger :controller="shared.reason" :payload="text" :aria-describedby="id">
            <template #render="{ props }">
                <slot :props="props" />
            </template>
        </PopoverTrigger>
        <span :id="id" hidden>{{ text }}</span>
    </template>
    <Popover v-else open-on-hover :delay="DELAY">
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
