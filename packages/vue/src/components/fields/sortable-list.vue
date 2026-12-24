<script setup lang="ts">
import { sortableMessage, type SortableOptions } from '@halogenhq/core/sortable';
import type { HTMLAttributes } from 'vue';
import { parts } from '@/components/fields/sortable';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

const {
    keys,
    orientation,
    class: className,
} = defineProps<{
    // The keys of the items, in order.
    keys: string[];
    // Runs once a move drops.
    change: (keys: string[]) => void;
    orientation?: SortableOptions['orientation'];
    class?: HTMLAttributes['class'];
}>();

const emit = defineEmits<{ reorder: [keys: string[]] }>();

const t = useTranslator();
</script>

<!-- Core's `sortable` primitive, whose keys `SortableInstructions` describe to screen readers. `render` draws the list
     as another element, such as a table's body. -->
<template>
    <parts.Root
        v-bind="$attrs"
        :value="keys"
        :orientation="orientation"
        :message="sortableMessage(t)"
        :class="className"
        @update:value="(next: string[]) => emit('reorder', next)"
    >
        <template #default="{ state }">
            <slot :order="state.order as string[]" />
        </template>
    </parts.Root>
</template>
