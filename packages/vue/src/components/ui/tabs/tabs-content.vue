<script setup lang="ts">
import { TabsPanel as TabsPanelPrimitive } from '@ui-sdk/vue/tabs';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

// `keepMounted` mounts a hidden panel, so that its fields still submit.
const {
    value,
    keepMounted = false,
    class: className,
} = defineProps<{
    value: string;
    keepMounted?: boolean;
    class?: HTMLAttributes['class'];
}>();

const classes = 'flex-1 text-sm outline-none';
</script>

<template>
    <TabsPanelPrimitive :value="value" :keep-mounted="keepMounted" :class="cn(classes, className)">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </TabsPanelPrimitive>
</template>
