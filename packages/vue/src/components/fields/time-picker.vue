<script setup lang="ts">
import { errorId, type TimePicker } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import TimeControl from '@/components/fields/time-control.vue';
import { controlState } from '@/components/fields/control-state';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import Input from '@/components/ui/input.vue';
import { cn } from '@/lib/cn';

// No time zone shifts a time of day. The store keeps the record's own value until the user changes the input, so that
// saving another field keeps its seconds.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: TimePicker;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { name, required, readOnly, withoutSeconds } = component;
const time = computed(() => (typeof value === 'string' && value !== '' ? value : null));
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <Input
            v-if="component.native"
            :id
            :name
            type="time"
            :step="withoutSeconds ? 60 : 1"
            :min="component.minTime?.slice(0, withoutSeconds ? 5 : 8)"
            :max="component.maxTime?.slice(0, withoutSeconds ? 5 : 8)"
            :model-value="time?.slice(0, withoutSeconds ? 5 : 8) ?? ''"
            :required
            :disabled
            :read-only="readOnly ?? undefined"
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            :class="cn('h-control w-fit dark:scheme-dark', controlState({ readOnly, disabled }))"
            @update:model-value="(next: string | undefined) => change(next === '' || next === undefined ? null : next)"
            @blur="blur"
        />
        <TimeControl
            v-else
            :component
            :label="component.label"
            :id
            :value="time"
            :change="(next: string | null) => change(next)"
            :blur
            :described-by="ariaDescribedBy"
            :invalid="!!error"
            :disabled
        />
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
