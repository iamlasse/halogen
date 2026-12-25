<script setup lang="ts">
import { tracks, type PerSize } from '@halogenhq/core/grid';
import type { CSSProperties, HTMLAttributes } from 'vue';
import { computed, useAttrs } from 'vue';
import { cn } from '@/lib/cn';

const {
    columns,
    fits = false,
    class: className,
} = defineProps<{
    columns: PerSize<number>;
    // A grid that `fits` its content, as a table's cell holds, is none: a container's width ignores its content, and
    // the table would squeeze the cell to nothing.
    fits?: boolean;
    class?: HTMLAttributes['class'];
}>();

// A class or an attribute given to the grid is the grid's alone, not its container's, as the react grid forwards them.
defineOptions({ inheritAttrs: false });

const attrs = useAttrs();

// The grid is its own container, so that the same grid in a modal and on a page each lay out by the width they have.
const layout = computed(() => tracks(columns, fits));
</script>

<template>
    <div data-slot="grid-container" :class="cn(!fits && '@container')">
        <div
            data-slot="grid"
            :class="cn('grid gap-x-field-x gap-y-field', layout.className, className)"
            :style="{ ...(layout.style as CSSProperties) }"
            v-bind="attrs"
        >
            <slot />
        </div>
    </div>
</template>
