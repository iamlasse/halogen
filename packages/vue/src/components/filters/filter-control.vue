<script setup lang="ts">
import { isBuiltinFilter, isCustomFilter, type FilterOf } from '@halogenhq/core/filters';
import type { Filter, FilterValue } from '@halogenhq/core';
import { computed } from 'vue';
import { cn } from '@/lib/cn';
import SelectFilter from '@/components/filters/select-filter.vue';
import TernaryFilter from '@/components/filters/ternary-filter.vue';
import Skeleton from '@/components/ui/skeleton.vue';

const { filter, value, labels } = defineProps<{
    filter: Filter;
    // `undefined` when the table isn't filtered by it.
    value: FilterValue | undefined;
    // By value, with those of the related records that the filter has chosen.
    labels: Record<string, string>;
}>();

const emit = defineEmits<{ change: [value: FilterValue | undefined] }>();

const kind = computed(() =>
    isBuiltinFilter(filter) && (filter.component === 'TernaryFilter' || filter.component === 'TrashedFilter')
        ? 'ternary'
        : isBuiltinFilter(filter) && filter.component === 'SelectFilter'
          ? 'select'
          : isCustomFilter(filter)
            ? 'custom'
            : 'unported',
);
</script>

<template>
    <!-- A checkbox or a switch has its label beside it instead of above, which its control itself lays out. -->
    <div :class="cn('flex min-w-0 flex-col gap-1.5')">
        <span class="text-sm font-medium">{{ filter.label }}</span>
        <TernaryFilter
            v-if="kind === 'ternary'"
            :filter="filter as FilterOf<'TernaryFilter' | 'TrashedFilter'>"
            :value="value"
            :labels="labels"
            @change="emit('change', $event)"
        />
        <SelectFilter
            v-else-if="kind === 'select'"
            :filter="filter as FilterOf<'SelectFilter'>"
            :value="value"
            :labels="labels"
            @change="emit('change', $event)"
        />
        <!-- shortcut: the custom filter's host form and the QueryFilter, QueryBuilder and DateFilter kinds land with
        their slices; the skeleton keeps the form's shape until then. -->
        <Skeleton v-else aria-hidden="true" class="h-control w-full" />
    </div>
</template>
