<script setup lang="ts">
import { ternaryOptions } from '@halogenhq/core/filters';
import { computed } from 'vue';
import { useTranslator } from '@/lib/i18n';
import FilterSelect, { type FilterProps } from '@/components/filters/filter-select.vue';

// `filter[name]` is `1` or `0`, or absent.
const props = defineProps<FilterProps<import('@halogenhq/core/filters').FilterOf<'TernaryFilter' | 'TrashedFilter'>>>();

const t = useTranslator();
const options = computed(() => ternaryOptions(props.filter, t));
</script>

<template>
    <FilterSelect
        :filter="filter"
        :value="value"
        :labels="labels"
        :label-id="labelId"
        :popup="popup"
        :options="options"
        @change="$emit('change', $event)"
    />
</template>
