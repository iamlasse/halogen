<script setup lang="ts">
import { Tooltip as TooltipPrimitive } from '@ui-sdk/vue/tooltip';

const { delay = 0, type } = defineProps<{ delay?: number; type?: 'label' | 'description' }>();
</script>

<template>
    <TooltipPrimitive :delay="delay" :type="type">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </TooltipPrimitive>
</template>
