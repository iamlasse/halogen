<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { rowParts } from '@/components/table/record-rows';
import { cn } from '@/lib/cn';

// A row of the table's body. `index` is the row's among those that the table shows. Core's `record-row` pattern draws
// the focus ring on the cells, above the pinned ones.
defineProps<{
    // The key of the row's record.
    value: string;
    // A row that leaves with the focus hands it to the row that takes its index, or to the last.
    index: number;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <!-- The registry's table row, as classes: a line under it, and the hover. -->
    <rowParts.Row
        :value="value"
        :index="index"
        :class="
            cn(
                'record-row border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted',
                $props.class,
            )
        "
    >
        <slot />
    </rowParts.Row>
</template>
