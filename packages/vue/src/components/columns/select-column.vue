<script setup lang="ts">
import type { SelectColumn } from '@halogenhq/core';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import OptionsCell from '@/components/columns/select-options-cell.vue';
import RelationshipCell from '@/components/columns/select-relationship-cell.vue';

// A select column's cell: over the column's own options, or over a relationship's records, which it searches on the
// server as the popup opens.
const { column, value, record, write, optionsUrl } = defineProps<
    ColumnCellProps<SelectColumn> & { optionsUrl?: string }
>();
</script>

<template>
    <RelationshipCell v-if="column.relationship" :column :value :record :write :options-url />
    <OptionsCell v-else :column :value :record :write />
</template>
