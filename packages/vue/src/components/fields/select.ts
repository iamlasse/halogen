import type { SelectOption } from '@halogenhq/core';
import type { ListData } from '@ui-sdk/core/select';
import type { FormDataConvertible } from '@inertiajs/core';

export type { SelectOption };

// `label` is empty for options without a heading.
export type Group = { label: string; items: SelectOption[] };

// The field's own, or else the catalog's.
export type Messages = {
    loading: string;
    searching: string;
    failed: string;
    noOptions: string;
    noSearchResults: string;
    searchPrompt?: string;
};

export type Choice = {
    name: string;
    id: string;
    // In the order shown.
    options: SelectOption[];
    // When some options have a heading.
    groups: Group[] | null;
    // They show but can't be chosen.
    disabledOptions: string[];
    // What a multiple select holds at most.
    maxItems: number | null;
    required: boolean;
    clearable: boolean;
    disabled: boolean;
    readOnly: boolean;
    placeholder?: string;
    // Disabled until the field that it depends on has a value, which its placeholder asks for.
    waiting?: boolean;
    invalid: boolean;
    describedBy?: string;
    onBlur?: () => void;
    messages: Messages;
    // Wraps an option's label rather than cut it short.
    wrap: boolean;
    // When the field sets one.
    side?: 'top' | 'bottom';
};

export type SingleProps = { choice: Choice; value: string | null; change: (key: string | null) => void };

export type ListProps = { choice: Choice; value: string[]; change: (keys: string[]) => void };

// How long a dependent select waits for its parents' values to settle.
export const DEBOUNCE_MS = 250;

// The key itself when no option has it.
export function labelOf(options: SelectOption[], key: string) {
    return options.find((option) => option.value === key)?.label ?? key;
}

// UI SDK's list knows every label from it before it first opens.
export function listData(choice: Choice, isDisabled: (key: string) => boolean): ListData {
    const item = ({ value, label }: SelectOption) => ({ value, label, disabled: isDisabled(value) });
    if (choice.groups === null) return choice.options.map(item);
    return choice.groups.flatMap((group): ListData =>
        group.label === ''
            ? group.items.map(item)
            : [{ type: 'group' as const, label: group.label, items: group.items.map(item) }],
    );
}

// Whether the user can't change the choice, which then shows no clear, chevron or option form.
export function isLocked(choice: Pick<Choice, 'disabled' | 'readOnly'>) {
    return choice.disabled || choice.readOnly;
}

// `null` stands for no choice, and a multiple select writes `[]` once it is cleared.
export function toKey(value: unknown) {
    return value === null || value === undefined || value === '' ? null : String(value);
}

// `null` when one of the values has no key.
export function toKeys(values: unknown): string[] | null {
    const keys = Array.isArray(values) ? values.map(toKey) : [];
    return keys.length > 0 && keys.every((key) => key !== null) ? (keys as string[]) : null;
}

export function toList(value: unknown) {
    return Array.isArray(value) ? value.map(String) : [];
}

// The value itself when every choice is among the options, or else without the others.
export function offered(value: FormDataConvertible, options: SelectOption[]): FormDataConvertible {
    const isOffered = (key: string) => options.some((option) => option.value === key);
    if (Array.isArray(value)) {
        const kept = value.filter((key) => isOffered(String(key)));
        return kept.length === value.length ? value : kept;
    }
    const key = toKey(value);
    return key === null || isOffered(key) ? value : null;
}
