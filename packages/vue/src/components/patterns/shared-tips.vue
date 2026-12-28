<script setup lang="ts">
import { createPopoverController } from '@ui-sdk/vue/popover';
import { createTooltipController, Tooltip as TooltipPrimitive } from '@ui-sdk/vue/tooltip';
import { Popover as PopoverPrimitive } from '@ui-sdk/vue/popover';
import { provide, ref, type VNode } from 'vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import { sharedTipsKey, type SharedTips } from './shared-tips';

// As long as a tooltip's delay, in milliseconds.
const REASON_DELAY = 600;

const shared: SharedTips = { tip: createTooltipController(), reason: createPopoverController() };
provide(sharedTipsKey, shared);

// A tip's payload, or a reason's text. UI SDK places a tip by its size as it opens: a payload that rendered later
// would grow it over its trigger, so a payload of nodes arrives as the function that draws them fresh.
const tipText = ref<string | (() => VNode[])>();
const reasonText = ref<string>();
</script>

<template>
    <slot />
    <TooltipPrimitive
        :controller="shared.tip"
        type="description"
        @payload-change="(payload) => (tipText = payload as string | (() => VNode[]))"
    >
        <TooltipContent>
            <component :is="tipText" v-if="typeof tipText === 'function'" />
            <template v-else>{{ tipText }}</template>
        </TooltipContent>
    </TooltipPrimitive>
    <PopoverPrimitive
        :controller="shared.reason"
        open-on-hover
        :delay="REASON_DELAY"
        @payload-change="(payload) => (reasonText = String(payload))"
    >
        <PopoverContent side="top" initial-focus="none" class="w-auto max-w-xs px-2 py-1 text-xs">
            {{ reasonText }}
        </PopoverContent>
    </PopoverPrimitive>
</template>
