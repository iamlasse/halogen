import {
    isDisabled,
    type Component,
    type FieldComponent,
    type FieldSnapshot,
    type FileUrls,
    type FormStore,
    type FormField,
    type Operation,
    type OptionLabels,
    type UploadTarget,
} from '@halogenhq/core';
import type { PerSize } from '@halogenhq/core/grid';
import type { VNode } from 'vue';

// `target` is what the file fields upload for: a resource's form or a schema page's, or an action's modal. `urls` show
// the record's files and `downloadUrls` download them, by field path.
export type FormFiles = { target: UploadTarget; urls?: FileUrls; downloadUrls?: FileUrls };

// In a grid of their own `columns`, one column each.
export type RenderItems = (components: Component[], columns: PerSize<number>, context: FormContext) => VNode[];

// The same object for as long as the form draws the same things, so that only what follows a value draws again with it.
export type FormContext = {
    store: FormStore;
    // A block's preview shows its values as a View page does.
    operation: Operation;
    // The rich editor loads its mentions and blocks under it.
    resourceUrl: string;
    // The selects and the host's fields whose options the server finds ask for them under it.
    optionsUrl: string;
    // The records that the relationship fields have chosen, by field.
    optionLabels: OptionLabels;
    // By the entry's name.
    entryUrls: Record<string, string>;
    columns: PerSize<number>;
    // A relationship select that ignores the record being edited leaves it out.
    recordKey?: string;
    files?: FormFiles;
    // Starts the ids of the controls: a repeater item's path, such as `members.0.`.
    idPrefix?: string;
    // Starts the fields' paths in the form's schema, which their uploads, option searches and option labels name them
    // by: a repeater's items', such as `speakers.`, or a builder's blocks' of one type, as `sections.sponsor.`, which
    // every item shares.
    fieldPath?: string;
    // A layout around the components puts their fields' labels beside their inputs.
    inlineLabel?: boolean;
    // Inside a card, a section is drawn flat rather than as a card of its own.
    nested?: boolean;
    // Each label of fields fused into one control is for screen readers alone.
    fused?: boolean;
    renderItems: RenderItems;
};

// The View page shows the form read-only, and a read-only field is disabled too when its control `disablesReadOnly`.
export function isControlDisabled(
    component: FieldComponent,
    state: FieldSnapshot['state'],
    operation: Operation,
    disablesReadOnly: boolean,
): boolean {
    return (
        operation === 'view' ||
        state.hidden ||
        state.disabled ||
        isDisabled(component, operation) ||
        (!!component.readOnly && disablesReadOnly)
    );
}

// `required` when `requiredOn` names the page or `requiredWhen` holds.
export function onPage<C extends FormField>(component: C, operation: Operation, requiredWhen: boolean): C {
    const required = component.required || (component.requiredOn ?? []).includes(operation) || requiredWhen;
    return required === component.required ? component : { ...component, required };
}

// Fused fields keep their labels for screen readers alone.
export function inGroup<C extends FormField>(component: C, context: FormContext): C {
    return context.fused ? { ...component, hiddenLabel: true } : component;
}

// Whether the field's control shows a read-only value itself, as a text input does.
export function showsReadOnly(component: FieldComponent) {
    switch (component.component) {
        case 'TextInput':
        case 'Textarea':
        case 'Select':
        case 'DateTimePicker':
        case 'TimePicker':
        case 'ColorPicker':
        case 'OneTimeCodeInput':
        case 'TagsInput':
        case 'KeyValue':
        case 'FileUpload':
        case 'RichEditor':
        case 'MarkdownEditor':
        case 'CodeEditor':
        case 'Slider':
            return true;
        default:
            return false;
    }
}
