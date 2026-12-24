<script setup lang="ts">
import { errorId, type Toggle } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import ToggleSwitch from '@/components/fields/toggle-switch.vue';
import Field from '@/components/ui/field/field.vue';
import FieldContent from '@/components/ui/field/field-content.vue';
import FieldError from '@/components/ui/field/field-error.vue';

// A switch with its label beside it, or above it when `inline` is `false`. The thumb shows `onIcon` or `offIcon` for
// the current state, and the track takes `onColor` or `offColor`.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: Toggle;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { name, onIcon, offIcon, onColor, offColor } = component;
const inline = computed(() => component.inline ?? true);
</script>

<template>
    <Field v-if="!inline" :data-invalid="!!error">
        <FieldHeading :component :id />
        <ToggleSwitch
            :id
            :name
            :checked="value === true"
            :required="component.accepted"
            :disabled
            :look="{ onIcon, offIcon, onColor, offColor }"
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            @update:checked="(checked: boolean) => change(checked)"
            @blur="blur"
        />
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
    <Field v-else orientation="horizontal" :data-invalid="!!error">
        <ToggleSwitch
            :id
            :name
            :checked="value === true"
            :required="component.accepted"
            :disabled
            :look="{ onIcon, offIcon, onColor, offColor }"
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            @update:checked="(checked: boolean) => change(checked)"
            @blur="blur"
        />
        <FieldContent>
            <FieldHeading :component :id />
            <FieldHelperText :component :id :value />
            <FieldError :id="errorId(id)">{{ error }}</FieldError>
        </FieldContent>
    </Field>
</template>
