<script setup lang="ts">
import TableHead from '@/components/ui/table/table-head.vue';
import { useTranslator } from '@/lib/i18n';

// The heading of the column that holds each row's handle, while the rows move.
withDefaults(defineProps<{ rowSpan?: number }>(), { rowSpan: undefined });

const t = useTranslator();
</script>

<template>
    <TableHead :rowspan="rowSpan" class="w-10">
        <span class="sr-only">{{ t('forms.fields.sortable.column') }}</span>
    </TableHead>
</template>
