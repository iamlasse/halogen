<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import SortableButtons from '@/components/fields/sortable/sortable-buttons.vue';
import SortableHandle from '@/components/fields/sortable-handle.vue';
import SortableItem from '@/components/fields/sortable-item.vue';
import ChipRemove from '@/components/patterns/chip-remove.vue';
import { ComboboxChip } from '@/components/ui/combobox';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{
    value: string;
    name: string;
    removeLabel?: string;
    buttons?: boolean;
    // Those of the list's handles, in a list that reorders.
    instructions?: string;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <ComboboxChip
        :value="value"
        :show-remove="false"
        :class="cn('max-w-full min-w-0', className, instructions && 'ps-0')"
    >
        <template v-if="instructions" #render="{ props, children }">
            <SortableItem v-bind="props" :value="value"><component :is="children" /></SortableItem>
        </template>
        <SortableHandle v-if="instructions" :value="value" :label="name" :instructions="instructions" size="icon-xs" />
        <span class="min-w-0 truncate"
            ><bdi><slot /></bdi
        ></span>
        <SortableButtons v-if="instructions && buttons" :value="value" :label="name" inline />
        <ChipRemove v-if="removeLabel" :label="removeLabel" />
    </ComboboxChip>
</template>
