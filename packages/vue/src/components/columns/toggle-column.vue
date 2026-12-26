<script setup lang="ts">
import type { ToggleColumn } from '@halogenhq/core';
import { computed } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import CellControl from '@/components/columns/cell-control.vue';
import { useCellWrite } from '@/components/columns/cell-write';
import ToggleSwitch from '@/components/fields/toggle-switch.vue';

const { column, value, write } = defineProps<ColumnCellProps<ToggleColumn>>();

const { error, save, disabled } = useCellWrite(() => write);

// The look rides in one object, which the giant icon-name union survives only inside.
const look = computed(() => ({
    onIcon: column.onIcon,
    offIcon: column.offIcon,
    onColor: column.onColor,
    offColor: column.offColor,
}));
</script>

<template>
    <CellControl :error="error">
        <ToggleSwitch
            :look="look"
            :checked="value === true"
            :disabled="disabled"
            :aria-label="column.label"
            :aria-invalid="!!error"
            @checked-change="(checked: string | boolean) => save(checked === true)"
        />
    </CellControl>
</template>
