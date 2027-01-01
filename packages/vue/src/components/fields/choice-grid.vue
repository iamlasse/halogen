<script setup lang="ts">
import { choiceLayout, type PerSize } from '@halogenhq/core/grid';
import type { GridDirection } from '@halogenhq/core';
import type { CSSProperties, HTMLAttributes } from 'vue';
import { computed } from 'vue';
import { cn } from '@/lib/cn';

// The grid is its own container, so that the same grid in a modal and on a page each lay out by the width they have.
const {
    columns,
    direction = null,
    class: className,
} = defineProps<{
    columns: PerSize<number>;
    direction?: GridDirection | null;
    class?: HTMLAttributes['class'];
}>();

const layout = computed(() => choiceLayout(columns, direction));
</script>

<template>
    <div data-slot="grid-container" class="@container">
        <div data-slot="grid" :class="cn(layout.className, className)" :style="layout.style as CSSProperties">
            <slot />
        </div>
    </div>
</template>
