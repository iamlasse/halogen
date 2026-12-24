<script setup lang="ts">
import { Collapsible as CollapsiblePrimitive } from '@ui-sdk/vue/collapsible';

// `open` controls the panel from outside, which `v-model:open` drives; without it the primitive keeps its own, whose
// state the toggle drives — the prop named, the primitive would hold nothing.
const { open } = defineProps<{ open?: boolean }>();

const emit = defineEmits<{ 'update:open': [value: boolean] }>();
</script>

<template>
    <CollapsiblePrimitive
        v-bind="open === undefined ? {} : { open }"
        @update:open="(value) => emit('update:open', value)"
    >
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </CollapsiblePrimitive>
</template>
