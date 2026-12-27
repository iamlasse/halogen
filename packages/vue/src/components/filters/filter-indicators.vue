<script setup lang="ts">
import type { Filter, FilterIndicator, FilterValue } from '@halogenhq/core';
import { formFilterRecord, indicatorOf, type FilterLabels } from '@halogenhq/core/filters';
import { computed } from 'vue';
import Button from '@/components/patterns/button.vue';
import FilterChips, { type FilterChip } from '@/components/patterns/filter-chips.vue';
import { useTranslator } from '@/lib/i18n';

// What the list shows of the filters that are on: a chip for each, which clears it. A custom filter's indicator that
// names a field of its form clears that field alone, and one that isn't removable has no button.
const {
    filters,
    values,
    labels,
    // The chips that the server gives a custom filter's input, by filter name.
    indicators = {},
    onChange,
    onReset,
} = defineProps<{
    filters: Filter[];
    values: Record<string, FilterValue>;
    labels: FilterLabels;
    indicators?: Record<string, FilterIndicator[]>;
    onChange: (name: string, value: FilterValue | undefined) => void;
    onReset: () => void;
}>();

const t = useTranslator();

const clearing = (name: string, field: string | null | undefined) => () => {
    if (!field) return onChange(name, undefined);
    const { [field]: _, ...rest } = formFilterRecord(values[name]);
    onChange(name, Object.keys(rest).length ? rest : undefined);
};

const chips = computed<FilterChip[]>(() =>
    filters
        .filter((filter) => values[filter.name] !== undefined)
        .flatMap((filter): FilterChip[] => {
            const own = indicators[filter.name];
            if (own?.length)
                return own.map((indicator, index) => ({
                    key: `${filter.name}-${index}`,
                    label: indicator.label,
                    onRemove: indicator.removable ? clearing(filter.name, indicator.field) : null,
                }));
            return [
                {
                    key: filter.name,
                    label: indicatorOf(filter, values[filter.name], labels[filter.name] ?? {}, t),
                    onRemove: clearing(filter.name, null),
                },
            ];
        }),
);
</script>

<template>
    <FilterChips v-if="chips.length > 0" :chips="chips">
        <Button variant="link" size="sm" class="h-6 px-1 text-primary-text link-underline" @click="onReset">
            {{ t('table.filters.reset') }}
        </Button>
    </FilterChips>
</template>
