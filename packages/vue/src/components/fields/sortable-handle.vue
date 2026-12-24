<script setup lang="ts">
import { GripVerticalIcon } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { parts } from '@/components/fields/sortable';
import Button from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

const {
    value,
    label,
    instructions,
    size = 'icon-sm',
    class: className,
} = defineProps<{
    value: string;
    // Named after the item's `label`.
    label: string;
    // The id of the list's `SortableInstructions`.
    instructions: string;
    // `icon-xs` fits inside a chip.
    size?: 'icon-xs' | 'icon-sm';
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();
</script>

<template>
    <parts.Handle
        :value
        :label
        :aria-label="t('forms.fields.sortable.handle', { label })"
        :aria-describedby="instructions"
        :title="t('forms.fields.sortable.handle', { label })"
        :class="cn('cursor-grab touch-none active:cursor-grabbing', className)"
    >
        <template #render="{ props, children }">
            <Button variant="ghost" :size v-bind="props">
                <component :is="children" />
            </Button>
        </template>
        <GripVerticalIcon aria-hidden="true" />
    </parts.Handle>
</template>
