<script setup lang="ts">
import { colorClass, isBlankText, type Color, type TextInputColumn } from '@halogenhq/core';
import { readNumber } from '@halogenhq/core/number-input';
import { computed, ref, watch } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import CellControl from '@/components/columns/cell-control.vue';
import { useCellWrite } from '@/components/columns/cell-write';
import { fieldSurface } from '@/components/fields/control-state';
import Icon from '@/components/icon.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import InputGroupText from '@/components/ui/input-group/input-group-text.vue';
import { cn } from '@/lib/cn';

function textOf(value: unknown) {
    return value === null || value === undefined ? '' : String(value);
}

const { column, value, write } = defineProps<ColumnCellProps<TextInputColumn>>();

const { error, save, disabled } = useCellWrite(() => write);

const shown = computed(() => textOf(value));
// The record's value as the draft started from it, so that a save that lands, or a rollback, restarts the draft.
const draft = ref(shown.value);
watch(shown, (next) => (draft.value = next));

const number = computed(() => column.type === 'number');

const commit = () => {
    if (draft.value === shown.value) return;
    const blank = isBlankText(draft.value);
    const next =
        blank && column.nullable === true ? null : number.value && !blank ? readNumber(draft.value) : draft.value;
    save(next);
};

// Enter saves what was typed, and Escape puts the record's value back.
const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') commit();
    if (event.key === 'Escape') draft.value = shown.value;
};

const color = (icon: Color | null | undefined) => (icon ? colorClass(icon, 'solidText') : undefined);
</script>

<template>
    <CellControl :error="error">
        <InputGroup :aria-disabled="disabled || undefined" :class="cn('h-control-sm min-w-32', fieldSurface)">
            <InputGroupInput
                :type="column.type ?? 'text'"
                :inputmode="column.inputMode ?? undefined"
                :step="number ? (column.step ?? 'any') : undefined"
                :placeholder="column.placeholder ?? undefined"
                :model-value="draft"
                :disabled="disabled"
                :aria-label="column.label"
                :aria-invalid="!!error"
                @update:model-value="(text: string) => (draft = text)"
                @blur="commit"
                @keydown="onKeydown"
            />
            <InputGroupAddon v-if="column.prefix || column.prefixIcon" align="inline-start">
                <InputGroupText v-if="column.prefix">{{ column.prefix }}</InputGroupText>
                <Icon
                    v-if="column.prefixIcon"
                    :name="column.prefixIcon"
                    aria-hidden="true"
                    :class="cn(color(column.prefixIconColor))"
                />
            </InputGroupAddon>
            <InputGroupAddon v-if="column.suffix || column.suffixIcon" align="inline-end">
                <Icon
                    v-if="column.suffixIcon"
                    :name="column.suffixIcon"
                    aria-hidden="true"
                    :class="cn(color(column.suffixIconColor))"
                />
                <InputGroupText v-if="column.suffix">{{ column.suffix }}</InputGroupText>
            </InputGroupAddon>
        </InputGroup>
    </CellControl>
</template>
