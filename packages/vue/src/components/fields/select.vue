<script setup lang="ts">
import { errorId, type OptionLabels, type Select, type SelectOption } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { useAsyncOptions } from '@ui-sdk/vue/async-options';
import { Select as SelectRoot, SelectClear } from '@ui-sdk/vue/select';
import { computed, ref, watch, type ComponentPublicInstance, type ComputedRef } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import SelectAffixes from '@/components/fields/select-affixes.vue';
import {
    DEBOUNCE_MS,
    labelOf,
    listData,
    offered,
    toKey,
    toKeys,
    toList,
    type Choice,
    type ListProps,
    type SingleProps,
} from '@/components/fields/select';
import SelectChips from '@/components/fields/select-chips.vue';
import SelectClearButton from '@/components/fields/select-clear-button.vue';
import SelectFieldTrigger from '@/components/fields/select-trigger.vue';
import SelectOptionsList from '@/components/fields/select-options.vue';
import SelectReorder from '@/components/fields/select-reorder.vue';
import SelectSearchInput from '@/components/fields/select-search-input.vue';
import SelectSearchOptions from '@/components/fields/select-search-options.vue';
import SelectRelationship from '@/components/fields/select-relationship.vue';
import type { Related } from '@/components/fields/select-relationship';
import { Combobox } from '@/components/ui/combobox';
import Field from '@/components/ui/field/field.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import { getJson } from '@/lib/http';
import { useTranslator } from '@/lib/i18n';

// `optionsUrl` is the URL of the form's owner, such as a resource or an action, under which a relationship or dependent
// select loads its options. `optionLabel` names the records that the value starts with, which the edit page preloads.
// `parentValue` is the value that a dependent select's options depend on, or the list of those that its `optionsFrom`
// names, and `parentLabel` the first of those fields' label. `recordKey` goes with the searches of a relationship
// select that ignores the record being edited.
const {
    component,
    value,
    change,
    blur,
    id,
    ariaDescribedBy,
    error,
    disabled,
    path,
    optionsUrl,
    optionLabel,
    parentValue,
    parentLabel,
    recordKey,
} = defineProps<{
    component: Select;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
    path?: string;
    optionsUrl?: string;
    optionLabel?: OptionLabels[string];
    parentValue?: FormDataConvertible;
    parentLabel?: string;
    recordKey?: string;
}>();

const t = useTranslator();

// The chips box, which the list's content sits beside.
const anchorEl = ref<HTMLElement | ComponentPublicInstance | null>(null);
const setAnchor = (el: HTMLElement | ComponentPublicInstance | null) => {
    anchorEl.value = el;
};

const { name, required, placeholder, searchable, multiple, relationship, optionsFrom, boolean } = component;
// A relationship select's records, and a search-results select's options, come from the server as the user types.
const remote = !!relationship || !!component.searchResults;
const field = encodeURIComponent(path ?? name);
const url = optionsUrl ? `${optionsUrl}/fields/${field}/options` : undefined;

// The label of the chosen record, when the page preloaded one.
const optionLabelText = typeof optionLabel === 'string' ? optionLabel : undefined;

// Where a relationship select searches the related model's records, and what it can open.
const related = computed((): Related => ({
    url: url ?? '',
    preload: !!relationship?.preload,
    params: {
        ...(relationship?.ignoreRecord && recordKey !== undefined ? { record: recordKey } : {}),
        ...(remote && optionsFrom && parents !== null ? { parent: parents } : {}),
    },
    debounce: component.searchDebounce ?? undefined,
    optionForm: {
        url: `${optionsUrl ?? ''}/fields/${field}/option-form`,
        create: !!component.createOptionForm && !disabled && !component.readOnly,
        edit: !!component.editOptionForm && !disabled && !component.readOnly,
        label: component.label,
        titleAttribute: relationship?.titleAttribute,
    },
    table: {
        url: `${optionsUrl ?? ''}/fields/${field}/table`,
        show: !!component.tableSelect && !disabled && !component.readOnly,
        label: component.label,
    },
}));

// A boolean select sends `true` and `false` rather than their keys.
const onChange = (next: FormDataConvertible) => change(boolean && typeof next === 'string' ? next === 'true' : next);

const parents = typeof optionsFrom === 'string' ? toKey(parentValue) : toKeys(parentValue);
const dependent = useDependentOptions(
    computed(() => (optionsFrom && !remote ? (url ?? null) : null)),
    parents,
    value,
    onChange,
);
// A search for the options of other fields' values has nothing to find while one of them has none.
const searchesNothing = remote && !!optionsFrom && parents === null;

const ungrouped = computed((): SelectOption[] =>
    boolean
        ? [
              { value: 'true', label: t('values.true') },
              { value: 'false', label: t('values.false') },
          ]
        : (dependent.value?.options ?? component.options ?? []),
);
const optionGroups = component.optionGroups ?? [];

// Until its options first load, a dependent select shows no choice rather than the bare value.
const shown = computed(() => (dependent.value && !dependent.value.loaded ? null : value));

const choice = computed((): Choice => ({
    name,
    id,
    options: [...ungrouped.value, ...optionGroups.flatMap((group) => group.options)],
    groups:
        optionGroups.length === 0
            ? null
            : [
                  ...(ungrouped.value.length > 0 ? [{ label: '', items: ungrouped.value }] : []),
                  ...optionGroups.map((group) => ({ label: group.label, items: group.options })),
              ],
    disabledOptions: component.disabledOptions ?? [],
    maxItems: component.maxItems ?? null,
    required,
    clearable: !!component.nullable && !required && !component.withoutSelectablePlaceholder,
    disabled: disabled || !!dependent.value?.loading || searchesNothing,
    readOnly: !!component.readOnly,
    placeholder:
        searchesNothing && !disabled && parentLabel
            ? t('forms.fields.select.waiting', { label: parentLabel })
            : (placeholder ?? undefined),
    waiting: searchesNothing && !disabled && !!parentLabel,
    invalid: !!error,
    describedBy: ariaDescribedBy,
    onBlur: blur,
    messages: {
        loading: component.loadingMessage ?? t('forms.fields.select.searching'),
        searching: component.searchingMessage ?? t('forms.fields.select.searching'),
        failed: t('forms.fields.select.failed'),
        noOptions: component.noOptionsMessage ?? t('forms.fields.select.empty'),
        noSearchResults: component.noSearchResultsMessage ?? t('forms.fields.select.empty'),
        searchPrompt: component.searchPrompt ?? undefined,
    },
    wrap: !component.withoutOptionLabelWrapping,
    side: component.position ?? undefined,
}));

const single = computed((): SingleProps => ({
    choice: choice.value,
    value: toKey(shown.value),
    change: (key: string | null) => onChange(key),
}));
const list = computed((): ListProps => ({
    choice: choice.value,
    value: toList(shown.value),
    change: (keys: string[]) => onChange(keys),
}));

const clears = computed(() => choice.value.clearable && !(choice.value.disabled || choice.value.readOnly));
const singleDisabled = computed(() => (key: string) => choice.value.disabledOptions.includes(key));
const listDisabled = computed(
    () => (key: string) =>
        choice.value.disabledOptions.includes(key) ||
        (choice.value.maxItems !== null &&
            list.value.value.length >= choice.value.maxItems &&
            !list.value.value.includes(key)),
);
</script>

<!-- How long a dependent select waits for its parents' values to settle, and what it holds while it does. `parents`
     is `null` while a parent has no value. The result is `null` for a select whose options don't depend on a field. -->
<script lang="ts">
type DependentOptions = { options: SelectOption[]; loading: boolean; loaded: boolean; failed: boolean };

function useDependentOptions(
    url: ComputedRef<string | null>,
    parents: string | string[] | null,
    value: unknown,
    onChange: (value: FormDataConvertible) => void,
): ComputedRef<DependentOptions | null> {
    const parent = computed(() => (parents === null ? '' : JSON.stringify(parents)));
    const found = useAsyncOptions<SelectOption>(
        (query, { signal }) =>
            url.value === null
                ? Promise.resolve([])
                : getJson<SelectOption[]>(url.value, {
                      params: { parent: JSON.parse(query) as string | string[] },
                      signal,
                  }),
        // An empty query, as while a parent has no value, clears the options at once and loads nothing.
        {
            debounce: DEBOUNCE_MS,
            query: parent.value,
            immediate: url.value !== null && parent.value !== '',
            minLength: 1,
        },
    );
    // The choice the form starts with stands until a parent changes, as the server keeps it alongside its parents.
    const initial = parent.value;
    let changed = false;
    const loaded = ref(false);
    const { state, setQuery } = found;
    watch(
        [url, parent],
        () => {
            if (url.value === null || (parent.value === initial && !changed)) return;
            changed = true;
            setQuery(parent.value);
        },
        { immediate: true },
    );
    const dependent = computed((): DependentOptions | null => {
        if (url.value === null) return null;
        const settled = state.value.status !== 'loading' && state.value.query === parent.value;
        if (settled) loaded.value = true;
        const failed = state.value.status === 'error';
        // A failed load keeps the items of the parents before, which these don't offer.
        return {
            options: failed ? [] : state.value.items,
            loading: state.value.status === 'loading',
            loaded: loaded.value,
            failed,
        };
    });
    // The options that came are of the parents the form holds now, which may not offer what the user chose.
    watch(dependent, (next, last) => {
        if (next?.loaded && !last?.loaded && changed && !next.failed) {
            const kept = offered(value as FormDataConvertible, next.options);
            if (kept !== value) onChange(kept);
        }
    });
    return dependent;
}
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <SelectAffixes :component>
            <SelectRoot
                v-if="!remote && !searchable && !multiple"
                :name
                :items="listData(choice, singleDisabled)"
                :placeholder="choice.placeholder ?? (clears ? '—' : undefined)"
                :required
                :disabled="choice.disabled"
                :read-only="choice.readOnly"
                :value="single.value"
                @update:value="single.change"
            >
                <div class="relative">
                    <SelectFieldTrigger :choice="choice">
                        <SelectValue :class="clears && single.value !== null ? 'pe-8' : undefined" />
                    </SelectFieldTrigger>
                    <!-- A nullable column with no value reads as a dash, unless the field has a placeholder of its
                         own. -->
                    <SelectClear v-if="clears">
                        <template #render="{ props }">
                            <SelectClearButton v-bind="props" />
                        </template>
                    </SelectClear>
                </div>
                <SelectContent :side="choice.side" :align-item-with-trigger="choice.side === undefined">
                    <SelectOptionsList :choice :is-disabled="singleDisabled" />
                </SelectContent>
            </SelectRoot>
            <SelectRoot
                v-else-if="!remote && !searchable && multiple"
                multiple
                :name
                :items="listData(choice, listDisabled)"
                :placeholder="choice.placeholder"
                :required
                :disabled="choice.disabled"
                :read-only="choice.readOnly"
                :value="list.value"
                @update:value="list.change"
            >
                <SelectFieldTrigger :choice="choice">
                    <SelectValue />
                </SelectFieldTrigger>
                <SelectContent :side="choice.side" :align-item-with-trigger="choice.side === undefined">
                    <SelectOptionsList :choice :is-disabled="listDisabled" />
                </SelectContent>
            </SelectRoot>
            <SelectRelationship
                v-else-if="remote"
                :multiple="!!multiple"
                :choice="choice"
                :value="shown"
                :change="onChange"
                :label="optionLabelText"
                :labels="Array.isArray(optionLabel) ? optionLabel : []"
                :related
            />
            <Combobox
                v-else-if="!multiple"
                :items="listData(choice, singleDisabled)"
                :item-to-label="(key: string) => labelOf(choice.options, key)"
                :name
                :required
                :disabled="choice.disabled"
                :read-only="choice.readOnly"
                :value="single.value"
                @update:value="single.change"
            >
                <SelectSearchInput :choice />
                <SelectSearchOptions :choice :options="choice.options" :is-disabled="singleDisabled" />
            </Combobox>
            <Combobox
                v-else
                multiple
                :items="listData(choice, listDisabled)"
                :item-to-label="(key: string) => labelOf(choice.options, key)"
                :max-selected="choice.maxItems ?? undefined"
                :name
                :required
                :disabled="choice.disabled"
                :read-only="choice.readOnly"
                :value="list.value"
                @update:value="list.change"
            >
                <SelectChips
                    :choice="choice"
                    :set-anchor="setAnchor"
                    :label="(key: string) => labelOf(choice.options, key)"
                    :placeholder="choice.placeholder"
                />
                <SelectSearchOptions :choice :options="choice.options" :is-disabled="listDisabled" :anchor="anchorEl" />
            </Combobox>
        </SelectAffixes>
        <SelectReorder
            v-if="component.reorderable && multiple && !relationship"
            :choice="choice"
            :value="list.value"
            :change="list.change"
        />
        <FieldHelperText :component :id :value />
        <FieldDescription v-if="dependent?.failed" role="alert">
            {{ t('forms.fields.select.failed') }}
        </FieldDescription>
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
