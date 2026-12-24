<script setup lang="ts">
import { CollapsiblePanel as CollapsiblePanelPrimitive } from '@ui-sdk/vue/collapsible';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

// `keepMounted` mounts a closed panel's content, so that its fields still submit.
const { keepMounted = false, class: className } = defineProps<{
    keepMounted?: boolean;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <CollapsiblePanelPrimitive :keep-mounted="keepMounted" :class="cn(className)">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </CollapsiblePanelPrimitive>
</template>
