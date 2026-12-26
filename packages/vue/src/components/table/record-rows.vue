<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { rowParts } from '@/components/table/record-rows';
import { useRowNavigation } from '@/lib/use-row-navigation';
import { cn } from '@/lib/cn';

// The table's body. Core's `rows` moves the keyboard along the rows; the shortcut sheet lists its keys while the
// table shows.
defineProps<{
    // Selects or deselects a row, when it can be selected.
    onRowToggle?: (key: string) => void;
    class?: HTMLAttributes['class'];
}>();

useRowNavigation();
</script>

<template>
    <!-- The registry's table body, as a class: no line under the last row. -->
    <rowParts.Root :on-row-toggle="onRowToggle" :class="cn('[&_tr:last-child]:border-0', $props.class)">
        <slot />
    </rowParts.Root>
</template>
