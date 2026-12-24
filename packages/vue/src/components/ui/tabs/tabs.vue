<script setup lang="ts">
import { Tabs as TabsPrimitive, type TabsOrientation } from '@ui-sdk/vue/tabs';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

// `value` selects the tab from outside, which `v-model:value` drives; without it the primitive keeps its own.
// `activation` decides whether the arrow keys select as they move, or wait for Enter.
const {
    orientation = 'horizontal',
    value,
    activation,
    class: className,
} = defineProps<{
    orientation?: TabsOrientation;
    value?: string;
    activation?: 'automatic' | 'manual';
    class?: HTMLAttributes['class'];
}>();

const emit = defineEmits<{ 'update:value': [value: string] }>();

const classes = 'group/tabs flex gap-2 data-horizontal:flex-col';
</script>

<template>
    <TabsPrimitive
        :orientation="orientation"
        :value="value"
        :activation
        :class="cn(classes, className)"
        @update:value="(next) => next !== null && emit('update:value', next)"
    >
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </TabsPrimitive>
</template>
