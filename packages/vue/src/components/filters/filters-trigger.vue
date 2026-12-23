<script setup lang="ts">
import type { FilterValue } from '@halogenhq/core';
import { computed, useId } from 'vue';
import FilterButton from '@/components/patterns/filter-button.vue';
import FiltersPopup from '@/components/filters/filters-popup.vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';

const props = defineProps<
    FiltersProps & {
        // A phone's window opens the filters as a bottom sheet.
        sheet: boolean;
    }
>();

const emit = defineEmits<{
    apply: [values: Record<string, FilterValue>];
    reset: [];
}>();

const applied = (values: Record<string, FilterValue>) => emit('apply', values);
const count = computed(() => Object.keys(props.values).length);
</script>

<template>
    <FiltersPopup
        :table="table"
        :layout="layout"
        :values="values"
        :labels="labels"
        :options-url="optionsUrl"
        :sheet="sheet"
        @apply="applied"
        @reset="emit('reset')"
    />
</template>
