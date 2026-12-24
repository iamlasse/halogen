<script setup lang="ts">
import { isBlank, isObject, type KeyValueEntry } from '@halogenhq/core';
import { computed } from 'vue';
import { valueText } from '@/components/columns/text-format';
import Table from '@/components/ui/table/table.vue';
import TableBody from '@/components/ui/table/table-body.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import TableHead from '@/components/ui/table/table-head.vue';
import TableHeader from '@/components/ui/table/table-header.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import { useTranslator } from '@/lib/i18n';

// The pairs of a record's object, in the small table that a key-value entry draws.
const { component, value } = defineProps<{ component: KeyValueEntry; value: unknown }>();

const t = useTranslator();

const rows = computed(() => (isObject(value) ? Object.entries(value) : []));
</script>

<template>
    <p v-if="!rows.length" class="text-sm text-muted-foreground">{{ component.placeholder ?? '—' }}</p>
    <div v-else class="overflow-hidden rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{{ component.keyLabel ?? t('forms.fields.key_value.key') }}</TableHead>
                    <TableHead>{{ component.valueLabel ?? t('forms.fields.key_value.value') }}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                <TableRow v-for="[key, item] in rows" :key="key">
                    <TableCell class="font-medium whitespace-normal">{{ key }}</TableCell>
                    <TableCell class="whitespace-normal text-muted-foreground">
                        {{ isBlank(item) ? '—' : valueText(item) }}
                    </TableCell>
                </TableRow>
            </TableBody>
        </Table>
    </div>
</template>
