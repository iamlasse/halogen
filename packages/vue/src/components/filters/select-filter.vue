<script setup lang="ts">
import { searchesOptions, selectOptions } from '@halogenhq/core/filters';
import { computed, toRef } from 'vue';
import { useTranslator } from '@/lib/i18n';
import FilterSelect, { type FilterProps } from '@/components/filters/filter-select.vue';
import Skeleton from '@/components/ui/skeleton.vue';

const props = defineProps<FilterProps<import('@halogenhq/core/filters').FilterOf<'SelectFilter'>>>();

const t = useTranslator();
const options = computed(() => selectOptions(props.filter, t));
// shortcut: a filter that searches its options shows its skeleton, until filter-combobox ports; none of the walked
// resources names one yet.
const searching = computed(() => searchesOptions(props.filter, options.value));
</script>

<template>
    <template v-if="!searching">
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
    <template v-else>
        <component :is="popup?.trigger" v-if="popup?.trigger" />
        <Skeleton v-else aria-hidden="true" class="h-control w-full" />
    </template>
</template>
