<script setup lang="ts">
import { errorId, type Checkbox } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { fieldSurface } from '@/components/fields/control-state';
import CheckboxControl from '@/components/ui/checkbox.vue';
import Field from '@/components/ui/field/field.vue';
import FieldContent from '@/components/ui/field/field-content.vue';
import FieldError from '@/components/ui/field/field-error.vue';

// Only an `accepted` checkbox is required in the browser: a required one may still be left unchecked, since `false` is
// a value.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: Checkbox;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { name, accepted } = component;
</script>

<template>
    <Field orientation="horizontal" :data-invalid="!!error">
        <CheckboxControl
            :id
            :name
            :checked="value === true"
            :required="accepted"
            :disabled
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            :class="fieldSurface"
            @update:checked="(checked: unknown) => change(checked === true)"
            @blur="blur"
        />
        <FieldContent>
            <FieldHeading :component :id />
            <FieldHelperText :component :id :value />
            <FieldError :id="errorId(id)">{{ error }}</FieldError>
        </FieldContent>
    </Field>
</template>
