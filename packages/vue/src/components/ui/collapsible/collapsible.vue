<script setup lang="ts">
import { Collapsible as CollapsiblePrimitive } from '@ui-sdk/vue/collapsible';

// `open` controls the panel from outside, which `v-model:open` drives; without it the primitive keeps its own.
const { open } = defineProps<{ open?: boolean }>();

const emit = defineEmits<{ 'update:open': [value: boolean] }>();
</script>

<template>
    <CollapsiblePrimitive :open="open" @update:open="(value) => emit('update:open', value)">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </CollapsiblePrimitive>
</template>
