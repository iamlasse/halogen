<script setup lang="ts">
import type { CheckboxColumn } from '@halogenhq/core';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import CellControl from '@/components/columns/cell-control.vue';
import { useCellWrite } from '@/components/columns/cell-write';
import Checkbox from '@/components/ui/checkbox.vue';

const { column, value, write } = defineProps<ColumnCellProps<CheckboxColumn>>();

const { error, save, disabled } = useCellWrite(() => write);
</script>

<template>
    <CellControl :error="error">
        <Checkbox
            :checked="value === true"
            :disabled="disabled"
            :aria-label="column.label"
            :aria-invalid="!!error"
            @checked-change="(checked: string | boolean) => save(checked === true)"
        />
    </CellControl>
</template>
