<script setup lang="ts">
import {
    changeField,
    descriptionId,
    errorId,
    hintId,
    leaveField,
    type Component,
    type FieldSnapshot,
    type FormField,
    type Checkbox as CheckboxType,
    type DateRangePicker,
    type DateTimePicker,
    type ColorPicker,
    type KeyValue,
    type TagsInput,
    type Slider,
    type TimePicker,
    type CheckboxList,
    type ToggleButtons as ToggleButtonsType,
    type Radio as RadioType,
    type Toggle as ToggleType,
    type OneTimeCodeInput,
    type Select,
    type Textarea,
    type TextInput,
} from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { provide } from 'vue';
import CheckboxField from '@/components/fields/checkbox.vue';
import CheckboxListField from '@/components/fields/checkbox-list.vue';
import DateRangePickerField from '@/components/fields/date-range-picker.vue';
import DateTimePickerField from '@/components/fields/date-time-picker.vue';
import ColorPickerField from '@/components/fields/color-picker.vue';
import KeyValueField from '@/components/fields/key-value.vue';
import SliderField from '@/components/fields/slider.vue';
import TagsInputField from '@/components/fields/tags-input.vue';
import TimePickerField from '@/components/fields/time-picker.vue';
import RadioField from '@/components/fields/radio.vue';
import ToggleButtonsField from '@/components/fields/toggle-buttons.vue';
import ToggleField from '@/components/fields/toggle.vue';
import OneTimeCodeField from '@/components/fields/one-time-code-input.vue';
import SelectField from '@/components/fields/select.vue';
import TextInputField from '@/components/fields/text-input.vue';
import TextareaField from '@/components/fields/textarea.vue';
import { FORM_STORE } from '@/components/fields/form-actions';
import { hasHelperText, hasHint } from '@/components/fields/field-heading';
import { useFormField, useFormStore } from '@/lib/use-form-store';

// The text family's fixture, as an edit page's fields would be: the store of a form on the wire's shapes, each
// control following its own field of the store.
const components = [
    {
        component: 'TextInput',
        name: 'title',
        label: 'Title',
        required: true,
        placeholder: 'A title',
        hint: 'What the post is called',
        hintIcon: 'circle-help',
        hintIconTooltip: 'The name the table lists it under',
        maxLength: 40,
        helperText: 'Shown everywhere the post appears.',
        belowContent: [{ type: 'characterCount' }],
    },
    {
        component: 'TextInput',
        name: 'seats',
        label: 'Seats',
        type: 'number',
        minValue: 1,
        maxValue: 10,
        step: 1,
        prefixIcon: 'users',
        suffix: 'seats',
    },
    {
        component: 'TextInput',
        name: 'secret',
        label: 'API key',
        type: 'password',
        revealable: true,
        autocomplete: 'new-password',
    },
    {
        component: 'TextInput',
        name: 'domain',
        label: 'Domain',
        copyable: true,
        suffix: '.dev',
    },
    {
        component: 'TextInput',
        name: 'locale',
        label: 'Locale',
        datalist: ['en', 'fr', 'de'],
    },
    {
        component: 'Textarea',
        name: 'body',
        label: 'Body',
        placeholder: 'What the post says',
        autosize: true,
        helperText: 'Markdown is welcome.',
    },
    {
        component: 'Select',
        name: 'status',
        label: 'Status',
        nullable: true,
        options: [
            { value: 'draft', label: 'Draft' },
            { value: 'review', label: 'In review', description: 'Waiting for a second pair of eyes' },
            { value: 'sent', label: 'Sent', icon: 'paper-airplane' },
        ],
        disabledOptions: ['review'],
        prefixIcon: 'flag',
    },
    {
        component: 'Select',
        name: 'channel',
        label: 'Channel',
        optionGroups: [
            {
                label: 'Owned',
                options: [
                    { value: 'site', label: 'Site' },
                    { value: 'blog', label: 'Blog' },
                ],
            },
            {
                label: 'Rented',
                options: [
                    { value: 'social', label: 'Social' },
                    { value: 'email', label: 'Email' },
                ],
            },
        ],
        placeholder: 'Where it goes out',
    },
    {
        component: 'Select',
        name: 'publish',
        label: 'Publish',
        boolean: true,
        searchable: true,
        placeholder: 'Search the choice',
    },
    {
        component: 'Select',
        name: 'tags',
        label: 'Tags',
        searchable: true,
        multiple: true,
        maxItems: 3,
        options: [
            { value: 'alpha', label: 'Alpha' },
            { value: 'beta', label: 'Beta' },
            { value: 'gamma', label: 'Gamma' },
            { value: 'delta', label: 'Delta' },
            { value: 'epsilon', label: 'Epsilon' },
        ],
    },
    {
        component: 'Checkbox',
        name: 'featured',
        label: 'Feature on the site',
        description: 'Shows the post on the front page.',
    },
    {
        component: 'OneTimeCodeInput',
        name: 'code',
        label: 'Confirmation code',
        length: 6,
        helperText: 'The six digits the app shows.',
    },
    {
        component: 'Radio',
        name: 'visibility',
        label: 'Visibility',
        inline: true,
        options: [
            { value: 'public', label: 'Public' },
            { value: 'members', label: 'Members' },
        ],
        descriptions: { members: 'Only signed-in members read it.' },
        disabledOptions: ['members'],
    },
    {
        component: 'Toggle',
        name: 'notify',
        label: 'Notify me',
        onIcon: 'bell',
        onColor: 'info',
    },
    {
        component: 'CheckboxList',
        name: 'channels',
        label: 'Channels',
        bulkToggleable: true,
        searchable: true,
        options: [
            { value: 'site', label: 'Site', description: 'The public one' },
            { value: 'blog', label: 'Blog' },
            { value: 'social', label: 'Social' },
            { value: 'email', label: 'Email', description: 'The newsletter' },
        ],
    },
    {
        component: 'ToggleButtons',
        name: 'tone',
        label: 'Tone',
        boolean: true,
        size: 'sm',
        tooltips: { true: 'Friendly', false: 'Formal' },
    },
    {
        component: 'DateTimePicker',
        name: 'when',
        label: 'When',
        minutesStep: 15,
        helperText: 'The panel zone shows beside it.',
    },
    {
        component: 'DateTimePicker',
        name: 'archived_at',
        label: 'Archived at',
        native: true,
        withoutSeconds: true,
    },
    {
        component: 'TimePicker',
        name: 'doors',
        label: 'Doors',
        hoursStep: 1,
        minutesStep: 30,
    },
    {
        component: 'Slider',
        name: 'volume',
        label: 'Volume',
        minValue: 0,
        maxValue: 100,
        step: 5,
    },
    {
        component: 'Slider',
        name: 'range',
        label: 'Price range',
        minValue: 0,
        maxValue: 500,
        step: 10,
        range: true,
    },
    {
        component: 'TagsInput',
        name: 'topics',
        label: 'Topics',
        placeholder: 'Add one',
        separator: ',',
        splitKeys: [',', 'Enter'],
        suggestions: ['Drafting', 'Publishing', 'Analytics'],
        maxItems: 5,
    },
    {
        component: 'KeyValue',
        name: 'meta',
        label: 'Meta',
        keyPlaceholder: 'Name',
        valuePlaceholder: 'Value',
    },
    {
        component: 'ColorPicker',
        name: 'accent',
        label: 'Accent',
        nullable: true,
        swatches: ['#7c3aed', '#059669', '#dc2626', '#f59e0b'],
    },
    {
        component: 'DateTimePicker',
        name: 'starts_at',
        label: 'From',
        minutesStep: 30,
        withoutTime: true,
    },
    {
        component: 'DateTimePicker',
        name: 'ends_at',
        label: 'To',
        minutesStep: 30,
        withoutTime: true,
    },
    {
        component: 'DateRangePicker',
        name: 'stay',
        label: 'Stay',
        children: [
            { component: 'DateTimePicker', name: 'starts_at', label: 'From' },
            { component: 'DateTimePicker', name: 'ends_at', label: 'To' },
        ],
        helperText: 'Whole days.',
    },
    {
        component: 'Select',
        name: 'kind',
        label: 'Kind',
        multiple: true,
        reorderable: true,
        options: [
            { value: 'post', label: 'Post' },
            { value: 'page', label: 'Page' },
            { value: 'note', label: 'Note' },
        ],
    },
] as unknown as TextInput[];

const store = useFormStore(() => ({
    components: components as unknown as Component[],
    operation: 'create',
    record: {
        domain: 'halogen',
        kind: ['note', 'post'],
        featured: true,
        topics: ['Drafting', 'Publishing'],
        accent: '#7c3aed',
    },
}));
provide(FORM_STORE, store);

const fields = components.map((component) => ({ component, field: useFormField(store, component.name) }));

// The ends of the range picker, which the renderer wires from the form's own fields. The fixture wires them by name.
const endProps = (name: string) => {
    const entry = fields.find((candidate) => candidate.component.name === name)!;
    return {
        component: entry.component as unknown as DateTimePicker,
        value: entry.field.value.value ?? null,
        change: (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next),
        blur: () => leaveField(store, entry.component as unknown as FormField, 'create'),
        id: entry.component.name,
        ariaDescribedBy: undefined,
        error: entry.field.value.error,
        disabled: entry.field.value.state.disabled === true,
    };
};

const describedBy = (component: TextInput, field: FieldSnapshot) =>
    [
        hasHelperText(component) && descriptionId(component.name),
        hasHint(component) && hintId(component.name),
        field.error && errorId(component.name),
    ]
        .filter(Boolean)
        .join(' ') || undefined;
</script>

<template>
    <div class="grid max-w-xl gap-4">
        <template v-for="entry in fields" :key="entry.component.name">
            <DateRangePickerField
                v-if="(entry.component as { component?: string }).component === 'DateRangePicker'"
                :component="entry.component as unknown as DateRangePicker"
                :start="endProps('starts_at')"
                :end="endProps('ends_at')"
            />
            <ColorPickerField
                v-else-if="(entry.component as { component?: string }).component === 'ColorPicker'"
                :component="entry.component as unknown as ColorPicker"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <TagsInputField
                v-else-if="(entry.component as { component?: string }).component === 'TagsInput'"
                :component="entry.component as unknown as TagsInput"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <KeyValueField
                v-else-if="(entry.component as { component?: string }).component === 'KeyValue'"
                :component="entry.component as unknown as KeyValue"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <DateTimePickerField
                v-else-if="(entry.component as { component?: string }).component === 'DateTimePicker'"
                :component="entry.component as unknown as DateTimePicker"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <TimePickerField
                v-else-if="(entry.component as { component?: string }).component === 'TimePicker'"
                :component="entry.component as unknown as TimePicker"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <SliderField
                v-else-if="(entry.component as { component?: string }).component === 'Slider'"
                :component="entry.component as unknown as Slider"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <CheckboxListField
                v-else-if="(entry.component as { component?: string }).component === 'CheckboxList'"
                :component="entry.component as unknown as CheckboxList"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <ToggleButtonsField
                v-else-if="(entry.component as { component?: string }).component === 'ToggleButtons'"
                :component="entry.component as unknown as ToggleButtonsType"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <RadioField
                v-else-if="(entry.component as { component?: string }).component === 'Radio'"
                :component="entry.component as unknown as RadioType"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <ToggleField
                v-else-if="(entry.component as { component?: string }).component === 'Toggle'"
                :component="entry.component as unknown as ToggleType"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <CheckboxField
                v-else-if="(entry.component as { component?: string }).component === 'Checkbox'"
                :component="entry.component as unknown as CheckboxType"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <OneTimeCodeField
                v-else-if="(entry.component as { component?: string }).component === 'OneTimeCodeInput'"
                :component="entry.component as unknown as OneTimeCodeInput"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <SelectField
                v-else-if="(entry.component as { component?: string }).component === 'Select'"
                :component="entry.component as unknown as Select"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <TextareaField
                v-else-if="(entry.component as { component?: string }).component === 'Textarea'"
                :component="entry.component as unknown as Textarea"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
            <TextInputField
                v-else
                :component="entry.component"
                :value="entry.field.value.value ?? null"
                :change="
                    (next: FormDataConvertible) => changeField(store, entry.component as unknown as FormField, next)
                "
                :blur="() => leaveField(store, entry.component as unknown as FormField, 'create')"
                :id="entry.component.name"
                :aria-described-by="describedBy(entry.component, entry.field.value)"
                :error="entry.field.value.error"
                :disabled="entry.field.value.state.disabled === true"
            />
        </template>
    </div>
</template>
