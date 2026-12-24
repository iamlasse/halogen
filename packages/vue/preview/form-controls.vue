<script setup lang="ts">
import type { Component } from '@halogenhq/core';
import FormRenderer from '@/components/form/form-renderer.vue';
import { useFormStore } from '@/lib/use-form-store';

// A form's fixture, on the wire's shapes: the store of a form the renderer draws, its fields alone, in sections, in a
// fieldset and in a flex's row.
const components = [
    {
        component: 'TextInput',
        name: 'title',
        label: 'Title',
        required: true,
        placeholder: 'A title',
        hint: 'What the post is called',
        hintIcon: 'info',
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
            { value: 'sent', label: 'Sent', icon: 'send' },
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
        reorderable: true,
        reorderableWithButtons: true,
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
] as unknown as Component[];

// The groups the form's layouts draw: a section as a card, a fieldset, and a flex whose row shows from `lg`.
const field = (name: string) => components.find((candidate) => (candidate as { name: string }).name === name);
const section = (heading: string, names: string[]) => ({
    component: 'Section',
    heading,
    children: names.map(field),
});
const group = (component: string, extra: object, names: string[]) => ({
    component,
    ...extra,
    children: names.map(field),
});
const form = [
    section('Writing', ['title', 'seats', 'secret', 'domain', 'locale', 'body']),
    section('Audience', [
        'status',
        'channel',
        'publish',
        'tags',
        'featured',
        'visibility',
        'notify',
        'channels',
        'tone',
    ]),
    group('Fieldset', { label: 'Timing', columns: { md: 2 } }, ['when', 'archived_at', 'doors']),
    group('Flex', { from: 'lg' }, ['volume', 'range']),
    section('Extras', ['topics', 'meta', 'accent', 'code', 'kind', 'stay']),
] as unknown as Component[];

const store = useFormStore(() => ({
    components: form,
    operation: 'create',
    record: {
        domain: 'halogen',
        kind: ['note', 'post'],
        featured: true,
        topics: ['Drafting', 'Publishing'],
        accent: '#7c3aed',
    },
}));
</script>

<template>
    <FormRenderer :store="store" resource-url="/admin/posts" class="max-w-3xl" />
</template>
