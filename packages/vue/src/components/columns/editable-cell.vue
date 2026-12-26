<script setup lang="ts">
import type { BuiltinColumn } from '@halogenhq/core';
import { computed } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import CheckboxColumnCell from '@/components/columns/checkbox-column.vue';
import { cellWrite, type CellEdit } from '@/components/columns/cell-write';
import SelectColumnCell from '@/components/columns/select-column.vue';
import TextInputColumnCell from '@/components/columns/text-input-column.vue';
import ToggleColumnCell from '@/components/columns/toggle-column.vue';

export type EditableColumn = Extract<
    BuiltinColumn,
    { component: 'ToggleColumn' | 'CheckboxColumn' | 'SelectColumn' | 'TextInputColumn' }
>;

// A cell the user may change. A chunk of its own, so that a list whose cells only show their values loads none of the
// controls (the cells' dispatcher loads it when one first shows).
const { column, value, record, edit } = defineProps<
    Omit<ColumnCellProps<EditableColumn>, 'write'> & { edit: CellEdit | null | undefined }
>();

// A cell that the user may not change has no write.
const write = computed(() => (edit ? cellWrite(edit, column) : null));
</script>

<template>
    <ToggleColumnCell v-if="column.component === 'ToggleColumn'" :column :value :record :write />
    <CheckboxColumnCell v-else-if="column.component === 'CheckboxColumn'" :column :value :record :write />
    <SelectColumnCell
        v-else-if="column.component === 'SelectColumn'"
        :column
        :value
        :record
        :write
        :options-url="edit?.optionsUrl"
    />
    <TextInputColumnCell v-else :column :value :record :write />
</template>
