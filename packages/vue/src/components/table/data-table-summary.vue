<script setup lang="ts">
import type { Column } from '@halogenhq/core';
import TableFooter from '@/components/ui/table/table-footer.vue';
import type { FooterSummaries, SummaryCell } from '@/components/table/data-table-summary';
import DataTableSummaryRow from '@/components/table/data-table-summary-row.vue';
import { useTranslator } from '@/lib/i18n';

// The list's summaries: what the page's records sum to, where the page has its own, and what all of them do.
defineProps<{
    summaries: FooterSummaries;
    label: string;
    cells: SummaryCell[];
    schemaColumns: Map<string, Column>;
}>();

const t = useTranslator();
</script>

<template>
    <TableFooter class="bg-card">
        <DataTableSummaryRow
            v-if="summaries.page"
            :cells="cells"
            :schema-columns="schemaColumns"
            :heading="t('table.summary.page')"
            :values="summaries.page"
        />
        <DataTableSummaryRow
            :cells="cells"
            :schema-columns="schemaColumns"
            :heading="t('table.summary.all', { label })"
            :values="summaries.all"
        />
    </TableFooter>
</template>
