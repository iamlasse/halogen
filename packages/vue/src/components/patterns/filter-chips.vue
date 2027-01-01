<script lang="ts">
import type { Component, HTMLAttributes } from 'vue';

export type FilterChip = {
    key: string;
    label: string;
    // A button that opens what the chip says, in the label's place.
    editor?: Component;
    // Removes what the chip says, or none for a chip that stays, as a fixed filter's.
    onRemove?: (() => void) | null;
    class?: HTMLAttributes['class'];
};
</script>

<script setup lang="ts">
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { XIcon } from '@lucide/vue';
import Button from '@/components/ui/button.vue';

const { chips, class: className } = defineProps<{
    chips: FilterChip[];
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();

const remove = (chip: FilterChip) => {
    chip.onRemove?.();
};
</script>

<template>
    <!-- The indicators of the active filters, a chip each, whose button removes it, with the slot after them, such as
    a Reset that removes them all. -->
    <div v-if="$slots.default" :class="cn('flex flex-wrap items-center gap-2', className)">
        <ul class="flex min-w-0 flex-wrap items-center gap-1.5" :aria-label="t('table.filters.label')">
            <li v-for="chip in chips" :key="chip.key" :class="cn('filter-chip', chip.class)">
                <component :is="chip.editor" v-if="chip.editor" />
                <span v-else data-filter-chip-label="">{{ chip.label }}</span>
                <Button
                    v-if="chip.onRemove"
                    variant="ghost"
                    size="icon-xs"
                    class="relative hit-area"
                    :aria-label="t('table.filters.remove', { indicator: chip.label })"
                    @click="remove(chip)"
                >
                    <XIcon aria-hidden="true" />
                </Button>
            </li>
        </ul>
        <slot />
    </div>
    <ul v-else class="flex min-w-0 flex-wrap items-center gap-1.5" :aria-label="t('table.filters.label')">
        <li v-for="chip in chips" :key="chip.key" :class="cn('filter-chip', chip.class)">
            <component :is="chip.editor" v-if="chip.editor" />
            <span v-else data-filter-chip-label="">{{ chip.label }}</span>
            <Button
                v-if="chip.onRemove"
                variant="ghost"
                size="icon-xs"
                class="relative hit-area"
                :aria-label="t('table.filters.remove', { indicator: chip.label })"
                @click="remove(chip)"
            >
                <XIcon aria-hidden="true" />
            </Button>
        </li>
    </ul>
</template>
