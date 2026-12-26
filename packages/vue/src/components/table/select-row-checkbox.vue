<script setup lang="ts">
import { computed } from 'vue';
import Checkbox from '@/components/ui/checkbox.vue';
import { fieldSurface } from '@/components/fields/control-state';
import { useRow, useRows } from '@/components/table/data-table-cells';
import { useTranslator } from '@/lib/i18n';
import { useSnapshot } from '@/lib/use-snapshot';

// Whether the row's record is selected. A shift-click selects from the row clicked last to this one.
const t = useTranslator();
const { selection, selectRow } = useRows();
const { key, canSelect } = useRow();
const checked = useSnapshot(selection, ({ keys }) => keys.has(key));

const isShift = (event: Event | undefined) =>
    event instanceof MouseEvent || event instanceof KeyboardEvent ? event.shiftKey : false;
const toggle = (next: string | boolean, details: { event?: Event }) =>
    selectRow(key, next === true, isShift(details.event));
</script>

<template>
    <Checkbox
        v-if="canSelect"
        :aria-label="t('table.selection.select_row')"
        :class="fieldSurface"
        :checked="checked"
        @checked-change="toggle"
    />
</template>
