<script setup lang="ts">
import { cellState, type IconColumn } from '@halogenhq/core';
import { computed } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import IconValue from '@/components/columns/icon-value.vue';
import Placeholder from '@/components/columns/placeholder.vue';
import Tip from '@/components/patterns/tip.vue';
import { cn } from '@/lib/cn';

// What the record's row carries for the cell (`cellState`) gives a single value an icon, a color or a tooltip of its
// own. Inside the row's link (`linked`), the icon itself shows the tooltip.
const { column, value, record, linked } = defineProps<ColumnCellProps<IconColumn> & { linked?: boolean }>();

// A list of values shows an icon for each; a boolean column shows one for the list itself.
const many = computed(() => (Array.isArray(value) && !column.boolean ? value : null));
const own = computed(() => cellState(record, column.name));
</script>

<template>
    <Placeholder v-if="many && !many.length" />
    <span v-else-if="many" :class="cn('inline-flex items-center gap-1', column.wrap && 'flex-wrap')">
        <IconValue v-for="(item, index) in many" :key="index" :format="column" :value="item" />
    </span>
    <IconValue v-else-if="!own?.tooltip" :format="column" :value :own />
    <!-- The tip's trigger attaches only to what it can focus, and a link holds no stop of its own: this one is
         focusable without joining the tab order. -->
    <Tip v-else-if="linked" type="label" :text="own.tooltip" class="inline-flex cursor-default">
        <template #trigger="{ props }">
            <span v-bind="props" tabindex="-1">
                <IconValue :format="column" :value :own />
            </span>
        </template>
    </Tip>
    <Tip v-else type="label" :text="own.tooltip" class="inline-flex cursor-default">
        <IconValue :format="column" :value :own />
    </Tip>
</template>
