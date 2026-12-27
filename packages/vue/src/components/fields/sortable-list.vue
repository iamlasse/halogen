<script setup lang="ts">
import { sortableMessage, type SortableOptions } from '@halogenhq/core/sortable';
import { parts } from '@/components/fields/sortable';
import { useTranslator } from '@/lib/i18n';

const { keys, orientation } = defineProps<{
    // The keys of the items, in order.
    keys: string[];
    orientation?: SortableOptions['orientation'];
}>();

// Runs once a move drops, with the keys in their new order.
const emit = defineEmits<{ reorder: [keys: string[]] }>();

const t = useTranslator();
</script>

<!-- Core's `sortable` primitive, whose keys the instructions describe to screen readers. The slot hands down the
     order a move shows while an item is up; the root's class and attributes fall through, as a grid's `contents`. -->
<template>
    <parts.Root
        :value="keys"
        :orientation="orientation"
        :message="sortableMessage(t)"
        @update:value="(next: string[]) => emit('reorder', next)"
    >
        <template #default="{ state }">
            <slot :order="state.order as string[]" />
        </template>
        <!-- `render` draws the list as another element, such as a table's body. -->
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope ?? {}" />
        </template>
    </parts.Root>
</template>
