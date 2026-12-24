<script setup lang="ts">
import { isBlankText, isObject, sameJson, errorId, type KeyValue } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { PlusIcon, Trash2Icon } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { controlState, controlSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import Input from '@/components/ui/input.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// `stored` marks a pair that the value held, whose key `withoutEditingKeys` keeps. Its own `id` keeps the row's inputs
// and their focus as the rows before it go.
type Row = { id: number; key: string; value: string; stored?: boolean };

let lastRow = 0;

const toRows = (given: unknown): Row[] => {
    if (!isObject(given)) return [];
    return Object.entries(given).map(([key, text]) => ({
        id: (lastRow += 1),
        key,
        value: text == null ? '' : String(text),
        stored: true,
    }));
};

const toObject = (rows: Row[]): Record<string, string> =>
    Object.fromEntries(rows.filter((row) => !isBlankText(row.key)).map((row) => [row.key, row.value]));

// The value is the JSON object of the rows that have a key, the last one winning when two share it. A row being typed
// keeps its place while its key is empty or repeats another.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: KeyValue;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { keyPlaceholder, valuePlaceholder, readOnly } = component;
const { withoutAdding, withoutDeleting, withoutEditingKeys, withoutEditingValues } = component;
const t = useTranslator();
const keyLabel = computed(() => component.keyLabel ?? t('forms.fields.key_value.key'));
const valueLabel = computed(() => component.valueLabel ?? t('forms.fields.key_value.value'));
const locked = computed(() => disabled || !!readOnly);

// As the user edits them, until a value that they don't write, such as a reset one, replaces them.
const rows = ref<Row[]>(toRows(value));
const shown = ref<unknown>(toObject(rows.value));
watch(
    () => value,
    (next) => {
        const current = next ?? {};
        if (!sameJson(shown.value, current)) {
            shown.value = current;
            rows.value = toRows(next);
        }
    },
);

const write = (next: Row[]) => {
    rows.value = next;
    shown.value = toObject(next);
    change(toObject(next));
};
const replace = (list: Row[], index: number, row: Row) => list.map((other, at) => (at === index ? row : other));
</script>

<template>
    <FieldSet :data-invalid="!!error">
        <FieldHeading :component :id :legend-id="`${id}-legend`" />
        <div role="group" :aria-labelledby="`${id}-legend`" class="grid gap-2">
            <div
                v-if="rows.length > 0"
                aria-hidden="true"
                class="grid grid-cols-key-value gap-2 text-sm text-muted-foreground"
            >
                <span>{{ keyLabel }}</span>
                <span>{{ valueLabel }}</span>
            </div>
            <div v-for="(row, index) in rows" :key="row.id" class="grid grid-cols-key-value items-center gap-2">
                <Input
                    :id="index === 0 ? id : undefined"
                    :model-value="row.key"
                    :placeholder="keyPlaceholder ?? undefined"
                    :disabled
                    :read-only="!!readOnly || (!!withoutEditingKeys && !!row.stored) || undefined"
                    :aria-label="`${keyLabel} ${index + 1}`"
                    :aria-invalid="!!error"
                    :aria-describedby="ariaDescribedBy"
                    :class="
                        cn(
                            'h-control',
                            controlState({
                                readOnly: !!readOnly || (!!withoutEditingKeys && !!row.stored),
                                disabled,
                            }),
                        )
                    "
                    @update:model-value="
                        (next: string | undefined) => write(replace(rows, index, { ...row, key: next ?? '' }))
                    "
                    @blur="blur"
                />
                <Input
                    :model-value="row.value"
                    :placeholder="valuePlaceholder ?? undefined"
                    :disabled
                    :read-only="!!readOnly || !!withoutEditingValues || undefined"
                    :aria-label="`${valueLabel} ${index + 1}`"
                    :aria-invalid="!!error"
                    :aria-describedby="ariaDescribedBy"
                    :class="cn('h-control', controlState({ readOnly: !!readOnly || !!withoutEditingValues, disabled }))"
                    @update:model-value="
                        (next: string | undefined) => write(replace(rows, index, { ...row, value: next ?? '' }))
                    "
                    @blur="blur"
                />
                <Button
                    v-if="!locked && !withoutDeleting"
                    type="button"
                    variant="ghost"
                    size="icon"
                    class="size-control"
                    :aria-label="`${t('forms.fields.key_value.remove')} ${index + 1}`"
                    @click="write(rows.filter((_, other) => other !== index))"
                >
                    <Trash2Icon aria-hidden="true" />
                </Button>
            </div>
            <Button
                v-if="!locked && !withoutAdding"
                type="button"
                variant="outline"
                size="sm"
                :class="cn('h-control-sm w-fit', controlSurface)"
                :id="rows.length === 0 ? id : undefined"
                @click="write([...rows, { id: (lastRow += 1), key: '', value: '' }])"
            >
                <PlusIcon aria-hidden="true" data-icon="inline-start" />
                {{ t('forms.fields.key_value.add') }}
            </Button>
        </div>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </FieldSet>
</template>
