<script setup lang="ts">
import type { FilterValue, Width } from '@halogenhq/core';
import { defersFilters } from '@halogenhq/core/filters';
import { modalWidth } from '@halogenhq/core';
import { computed, ref, useId } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import TableFilters, { type FiltersProps } from '@/components/filters/table-filters.vue';
import Button from '@/components/ui/button.vue';
import FilterButton from '@/components/patterns/filter-button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Sheet from '@/components/ui/sheet/sheet.vue';
import SheetContent from '@/components/ui/sheet/sheet-content.vue';
import SheetTitle from '@/components/ui/sheet/sheet-title.vue';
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
const count = computed(() => Object.keys(props.values).length);
// On a phone the filters open in a bottom sheet whatever the layout; a modal layout on a wide window opens the
// centred dialog; the dropdown is the list's popover.
const sheet = computed(() => props.sheet);
const modal = computed(() => !props.sheet && props.layout === 'modal');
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

const apply = (values: Record<string, FilterValue>) => emit('apply', values);
</script>

<template>
    <!-- On a phone the filters open in a bottom sheet whatever the layout. -->
    <Sheet v-if="sheet" :open="open" @update:open="open = $event">
        <FilterButton :count="count" aria-haspopup="dialog" @click="open = true" />
        <SheetContent side="bottom" class="gap-3 overflow-y-auto p-4">
            <div :class="cn('flex min-h-8 items-center justify-between gap-2', 'pe-8')">
                <SheetTitle class="font-medium">{{ t('table.filters.label') }}</SheetTitle>
                <Button v-if="count > 0" variant="link" size="sm" class="px-0 text-danger-text" @click="emit('reset')">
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
                @apply="apply"
                @applied="open = false"
            />
        </SheetContent>
    </Sheet>
    <ResponsiveDialog v-else-if="modal" :open="open" @update:open="open = $event">
        <FilterButton :count="count" aria-haspopup="dialog" @click="open = true" />
        <DialogContent class="responsive-dialog modal" :class="modalWidth(table.filtersFormWidth, 'lg')">
            <div class="flex min-h-8 items-center justify-between gap-2 pe-8">
                <DialogTitle class="font-medium">{{ t('table.filters.label') }}</DialogTitle>
                <Button v-if="count > 0" variant="link" size="sm" class="px-0 text-danger-text" @click="emit('reset')">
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
            <div class="flex min-h-8 items-center justify-between gap-2">
                <h2 :id="heading" class="font-medium">{{ t('table.filters.label') }}</h2>
                <Button v-if="count > 0" variant="link" size="sm" class="px-0 text-danger-text" @click="emit('reset')">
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
