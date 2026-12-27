<script setup lang="ts">
import {
    changeField,
    chosenOptionLabel,
    descriptionId,
    errorId,
    hintId,
    isPresented,
    leaveField,
    type FieldComponent,
} from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed } from 'vue';
import CheckboxField from '@/components/fields/checkbox.vue';
import CheckboxListField from '@/components/fields/checkbox-list.vue';
import ColorPickerField from '@/components/fields/color-picker.vue';
import DateTimePickerField from '@/components/fields/date-time-picker.vue';
import FileUploadField from '@/components/fields/file-upload.vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { hasHelperText, hasHint } from '@/components/fields/field-heading';
import KeyValueField from '@/components/fields/key-value.vue';
import OneTimeCodeField from '@/components/fields/one-time-code-input.vue';
import RadioField from '@/components/fields/radio.vue';
import SelectField from '@/components/fields/select.vue';
import SliderField from '@/components/fields/slider.vue';
import TagsInputField from '@/components/fields/tags-input.vue';
import TextInputField from '@/components/fields/text-input.vue';
import TimePickerField from '@/components/fields/time-picker.vue';
import ToggleField from '@/components/fields/toggle.vue';
import ToggleButtonsField from '@/components/fields/toggle-buttons.vue';
import TextareaField from '@/components/fields/textarea.vue';
import FieldValue from '@/components/entries/field-value.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import type { FormContext } from '@/components/form/form-context';
import { inGroup, isControlDisabled, onPage, showsReadOnly } from '@/components/form/form-context';
import { useFormField } from '@/lib/use-form-store';

// One of the form's fields: its control, or on a View page its value, under its heading.
const { component, context } = defineProps<{
    component: FieldComponent;
    context: FormContext;
}>();

const { store, operation } = context;
const id = computed(() => (context.idPrefix ?? '') + component.name);
const path = computed(() => (context.fieldPath ?? '') + component.name);
const field = useFormField(store, component.name);

const describedBy = computed(
    () =>
        [
            hasHelperText(component) && descriptionId(id.value),
            hasHint(component) && hintId(id.value),
            field.value.error && errorId(id.value),
        ]
            .filter(Boolean)
            .join(' ') || undefined,
);

const optionLabel = computed(() => context.optionLabels[path.value]);
// The names that the stored files had, which the file field shows its items by.
const fileNames = computed(() =>
    component.component === 'FileUpload' && component.fileNamesField
        ? store.getSnapshot().values[component.fileNamesField]
        : undefined,
);
const presented = computed(() => operation === 'view' && isPresented(component));
// The field as this page shows it: required where the page or its conditions make it so, its label hidden in a fused
// group. Every control and heading draws this one.
const shown = computed(() => inGroup(onPage(component, operation, field.value.state.required), context));
const fieldValue = computed(() => field.value.value ?? null);

// A control with a read-only state shows the value as it is, and any other control disabled.
const disabled = computed(() => isControlDisabled(component, field.value.state, operation, !showsReadOnly(component)));

// The props every control takes from its field.
const base = computed(() => ({
    value: fieldValue.value,
    change: (next: FormDataConvertible) => changeField(store, component, next),
    blur: () => leaveField(store, component, operation),
    id: id.value,
    ariaDescribedBy: describedBy.value,
    error: field.value.error,
    disabled: disabled.value,
}));

// The select's parents: whose values its options depend on, and the first one's label.
const optionsFrom = computed(() => (component.component === 'Select' ? component.optionsFrom : undefined));
const parents = computed(() =>
    optionsFrom.value
        ? (typeof optionsFrom.value === 'string' ? [optionsFrom.value] : optionsFrom.value).map(
              (parent) => store.getSnapshot().values[parent],
          )
        : undefined,
);
const parentLabel = computed(() => {
    const first =
        optionsFrom.value === undefined
            ? undefined
            : typeof optionsFrom.value === 'string'
              ? optionsFrom.value
              : optionsFrom.value[0];
    return first === undefined
        ? undefined
        : store.getSnapshot().fields.find((candidate) => candidate.name === first)?.label;
});
</script>

<template>
    <!-- On a View page without an infolist, the field's value shows as an entry would, with no control. -->
    <Field v-if="presented" :data-invalid="!!field.error">
        <FieldHeading :component="shown" :id="id" />
        <FieldValue
            :component="shown as never"
            :value="fieldValue"
            :option-label="chosenOptionLabel(optionLabel as never, fieldValue, context.fieldPath !== undefined)"
        />
        <FieldHelperText :component="shown" :id="id" :value="fieldValue" />
        <FieldError :id="errorId(id)">{{ field.error }}</FieldError>
    </Field>
    <!-- Each control draws its own field: its heading, itself, its helper text and its error. -->
    <template v-else>
        <TextInputField v-if="component.component === 'TextInput'" v-bind="base" :component="shown as never" />
        <TextareaField v-else-if="component.component === 'Textarea'" v-bind="base" :component="shown as never" />
        <SelectField
            v-else-if="component.component === 'Select'"
            v-bind="base"
            :component="shown as never"
            :path="path"
            :options-url="context.optionsUrl"
            :option-label="optionLabel as never"
            :parent-value="optionsFrom ? (typeof optionsFrom === 'string' ? parents?.[0] : parents) : undefined"
            :parent-label="parentLabel"
            :record-key="context.recordKey"
        />
        <ToggleField v-else-if="component.component === 'Toggle'" v-bind="base" :component="shown as never" />
        <DateTimePickerField
            v-else-if="component.component === 'DateTimePicker'"
            v-bind="base"
            :component="shown as never"
        />
        <TimePickerField v-else-if="component.component === 'TimePicker'" v-bind="base" :component="shown as never" />
        <CheckboxField v-else-if="component.component === 'Checkbox'" v-bind="base" :component="shown as never" />
        <CheckboxListField
            v-else-if="component.component === 'CheckboxList'"
            v-bind="base"
            :component="shown as never"
            :options-url="context.optionsUrl"
            :record-key="context.recordKey"
        />
        <RadioField v-else-if="component.component === 'Radio'" v-bind="base" :component="shown as never" />
        <ToggleButtonsField
            v-else-if="component.component === 'ToggleButtons'"
            v-bind="base"
            :component="shown as never"
        />
        <TagsInputField v-else-if="component.component === 'TagsInput'" v-bind="base" :component="shown as never" />
        <KeyValueField v-else-if="component.component === 'KeyValue'" v-bind="base" :component="shown as never" />
        <ColorPickerField v-else-if="component.component === 'ColorPicker'" v-bind="base" :component="shown as never" />
        <OneTimeCodeField
            v-else-if="component.component === 'OneTimeCodeInput'"
            v-bind="base"
            :component="shown as never"
        />
        <SliderField v-else-if="component.component === 'Slider'" v-bind="base" :component="shown as never" />
        <FileUploadField
            v-else-if="component.component === 'FileUpload'"
            v-bind="base"
            :component="shown as never"
            :path="path"
            :target="context.files?.target"
            :urls="context.files?.urls?.[path]"
            :download-urls="context.files?.downloadUrls?.[path]"
            :names="fileNames"
            :track-upload="store.trackUpload"
        />
    </template>
</template>
