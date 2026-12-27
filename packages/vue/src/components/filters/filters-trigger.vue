<script setup lang="ts">
import type { FilterValue } from '@halogenhq/core';
import { computed, defineAsyncComponent } from 'vue';
import FilterButton from '@/components/patterns/filter-button.vue';
import Suspense from '@/components/suspense.vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';

// The dropdown, the modal or the phone's sheet behind the button loads with the first list that has one.
const FiltersPopup = defineAsyncComponent<typeof import('./filters-popup.vue')>(() => import('./filters-popup.vue'));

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
    <!-- The button stands in its place, disabled, while that code loads. -->
    <Suspense>
        <template #fallback><FilterButton :count="count" disabled /></template>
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
    </Suspense>
</template>
