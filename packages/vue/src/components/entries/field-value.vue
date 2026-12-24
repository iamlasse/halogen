<script setup lang="ts">
import { chosenOptions, isBlank, type EntryComponent, type OptionLabel, type PresentedField } from '@halogenhq/core';
import { computed } from 'vue';
import { ENTRY_LABEL } from '@/components/entries/entry-label';
import EntryView from '@/components/entries/entry.vue';
import { cn } from '@/lib/cn';

// A View page without an infolist shows its form's fields this way, with no control, hint, placeholder or toolbar.
// shortcut: a color, a key-value, a code editor and the rich editors draw their own entry kinds with the slices after
// this one; until then they show as the plain text that any other unlisted field shows as.
const { component, value, optionLabel } = defineProps<{
    component: PresentedField;
    value: unknown;
    // The labels that the page carries for the ones a relationship chose.
    optionLabel?: OptionLabel;
}>();

const labelId = `${component.name}-label`;
const readOnly = computed(() => component.component === 'TextInput' || component.component === 'Textarea');
const blank = computed(() => isBlank(value));
const prefix = computed(() => (component.component === 'TextInput' ? component.prefix : undefined));
const suffix = computed(() => (component.component === 'TextInput' ? component.suffix : undefined));

// The text entry that shows the field's value, as its kind reads it.
const entry = computed((): { component: EntryComponent; value: unknown } | undefined => {
    const { name, label, hiddenLabel, inlineLabel } = component;
    const base = { name, label, hiddenLabel, inlineLabel };
    switch (component.component) {
        case 'Select':
        case 'Radio':
        case 'ToggleButtons':
        case 'CheckboxList':
            return {
                component: { component: 'TextEntry', ...base, list: Array.isArray(value) } as EntryComponent,
                value: chosenOptions(component, value, optionLabel),
            };
        // A tree's records come from the server, which names the chosen one.
        case 'TreeSelect':
            return {
                component: { component: 'TextEntry', ...base } as EntryComponent,
                value: chosenOptions({}, value, optionLabel),
            };
        case 'TagsInput':
            return { component: { component: 'TextEntry', ...base, badge: true } as EntryComponent, value };
        case 'DateTimePicker':
            return {
                component: {
                    component: 'TextEntry',
                    ...base,
                    format: component.withoutTime ? 'date' : 'dateTime',
                    timezone: component.timezone,
                } as EntryComponent,
                value,
            };
        case 'TextInput':
        case 'Textarea':
            return undefined;
        default:
            return { component: { component: 'TextEntry', ...base } as EntryComponent, value };
    }
});
</script>

<template>
    <!-- Keeps the text box's role, which names it by its label and says that it is read-only, and takes the focus as a
         read-only input does. -->
    <div
        v-if="readOnly"
        :class="cn('flex min-w-0', component.inlineLabel ? 'flex-row items-start gap-4' : 'flex-col gap-2')"
    >
        <span
            :id="labelId"
            :class="
                cn(
                    ENTRY_LABEL,
                    component.hiddenLabel && 'sr-only',
                    component.inlineLabel && 'w-32 shrink-0 pt-0.5 sm:w-40',
                )
            "
        >
            {{ component.label }}
        </span>
        <div
            role="textbox"
            tabindex="0"
            aria-readonly="true"
            :aria-labelledby="labelId"
            :aria-multiline="component.component === 'Textarea' || undefined"
            :class="
                cn(
                    'min-w-0 rounded-sm text-sm break-words whitespace-pre-line',
                    blank ? 'text-muted-foreground' : 'text-foreground',
                )
            "
        >
            {{ blank ? '—' : [prefix, String(value), suffix].filter(Boolean).join('') }}
        </div>
    </div>
    <EntryView v-else-if="entry" :component="entry.component" :value="entry.value" />
</template>
