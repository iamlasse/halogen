<script setup lang="ts">
import type { FilterValue, Width } from '@halogenhq/core';
import { defersFilters } from '@halogenhq/core/filters';
import { computed, ref, useId } from 'vue';
import { modalWidth } from '@halogenhq/core';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import TableFilters, { type FiltersProps } from '@/components/filters/table-filters.vue';
import Button from '@/components/patterns/button.vue';
import FilterButton from '@/components/patterns/filter-button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';

const props = defineProps<FiltersProps & { sheet: boolean }>();

const emit = defineEmits<{
    apply: [values: Record<string, FilterValue>];
    reset: [];
}>();

const t = useTranslator();
const heading = useId();
const open = ref(false);
const sheet = computed(() => props.sheet || props.layout === 'modal');
const count = computed(() => Object.keys(props.values).length);
const widths: Record<Width, string> = {
    sm: 'w-sm',
    md: 'w-md',
    lg: 'w-lg',
    xl: 'w-xl',
    '2xl': 'w-2xl',
    '3xl': 'w-3xl',
    '4xl': 'w-4xl',
    '5xl': 'w-5xl',
    '6xl': 'w-6xl',
    '7xl': 'w-7xl',
    full: 'w-(--available-width)',
};
const DIALOG_BODY = 'relative modal-body -my-1 min-h-0 flex-1 overflow-y-auto px-4 py-1 -mx-4 w-auto';

const apply = (values: Record<string, FilterValue>) => emit('apply', values);
</script>

<template>
    <!-- On a phone the filters open in a bottom sheet whatever the layout. -->
    <ResponsiveDialog v-if="sheet" :open="open" @update:open="open = $event">
        <FilterButton :count="count" aria-haspopup="dialog" @click="open = true" />
        <DialogContent class="responsive-dialog modal" :class="modalWidth(table.filtersFormWidth, 'lg')">
            <div :class="cn('flex min-h-8 items-center justify-between gap-2', 'pe-8')">
                <DialogTitle class="font-medium">{{ t('table.filters.label') }}</DialogTitle>
                <Button v-if="count > 0" variant="link" size="sm" class="text-danger-text" @click="emit('reset')">
                    {{ t('table.filters.reset') }}
                </Button>
            </div>
            <TableFilters
                :table="table"
                :layout="layout"
                :values="values"
                :labels="labels"
                :options-url="optionsUrl"
                :deferred="defersFilters(table, 'modal')"
                :body="DIALOG_BODY"
                @apply="apply"
                @applied="open = false"
            />
        </DialogContent>
    </ResponsiveDialog>
    <Popover v-else :open="open" @update:open="open = $event">
        <PopoverTrigger>
            <template #render="{ props: triggerProps }">
                <FilterButton :count="count" v-bind="triggerProps" />
            </template>
        </PopoverTrigger>
        <PopoverContent
            align="end"
            :aria-labelledby="heading"
            :class="
                cn(
                    'responsive-dialog @container max-w-(--available-width) gap-3 p-4',
                    table.filtersFormWidth && widths[table.filtersFormWidth],
                )
            "
        >
            <div :class="cn('flex min-h-8 items-center justify-between gap-2')">
                <h2 :id="heading" class="font-medium">{{ t('table.filters.label') }}</h2>
                <Button v-if="count > 0" variant="link" size="sm" class="text-danger-text" @click="emit('reset')">
                    {{ t('table.filters.reset') }}
                </Button>
            </div>
            <TableFilters
                :table="table"
                :layout="layout"
                :values="values"
                :labels="labels"
                :options-url="optionsUrl"
                :deferred="defersFilters(table, layout)"
                @apply="apply"
                @applied="open = false"
            />
        </PopoverContent>
    </Popover>
</template>
