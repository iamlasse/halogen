<script setup lang="ts">
import type { Column, ColumnSummaries } from '@halogenhq/core';
import { summarizers, summaryTexts } from '@halogenhq/core/table';
import { computed, type HTMLAttributes } from 'vue';
import type { SummaryCell } from '@/components/table/data-table-summary';
import SummaryValues from '@/components/table/summary-values.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import TableHead from '@/components/ui/table/table-head.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// Headed by what it sums up across the columns before the first that summarizes.
const { cells, schemaColumns, heading, values } = defineProps<{
    cells: SummaryCell[];
    schemaColumns: Map<string, Column>;
    // What the row sums up: the page's records, all the records, or a group's.
    heading: string;
    values: ColumnSummaries | undefined;
}>();

const t = useTranslator();
const locale = useFormattingLocale();
const timeZone = useTimeZone();

const summarized = (id: string) => summarizers(schemaColumns.get(id)).length > 0;
const span = computed(() =>
    Math.max(
        cells.findIndex((cell) => summarized(cell.id)),
        0,
    ),
);
const shown = computed(() => cells.slice(span.value));
// A table whose first column summarizes heads the row in that column's cell.
const headed = computed(() => (span.value === 0 ? shown.value[0] : undefined));
const rest = computed(() => shown.value.slice(headed.value ? 1 : 0));
const textsOf = (id: string) => {
    const column = schemaColumns.get(id);
    return column ? summaryTexts(column, values?.[id], t, { locale: locale.value, timeZone: timeZone.value }) : [];
};
const cellProps = (props: Record<string, unknown>) => props as HTMLAttributes;
</script>

<template>
    <TableRow :aria-busy="values ? undefined : true" class="hover:bg-transparent">
        <TableHead v-if="span > 0" scope="row" :colspan="span" class="text-muted-foreground">
            {{ heading }}
        </TableHead>
        <TableHead v-if="headed" :key="headed.id" scope="row" v-bind="cellProps(headed.props)">
            <span class="text-muted-foreground">{{ heading }}</span>
            <SummaryValues :values="textsOf(headed.id)" :loading="!values" />
        </TableHead>
        <TableCell v-for="cell in rest" :key="cell.id" v-bind="cellProps(cell.props)">
            <SummaryValues :values="textsOf(cell.id)" :loading="!values" />
        </TableCell>
    </TableRow>
</template>
