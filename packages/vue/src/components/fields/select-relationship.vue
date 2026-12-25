<script setup lang="ts">
import type { SelectOption } from '@halogenhq/core';
import { computed, ref, type ComponentPublicInstance } from 'vue';
import { labelOf, type Choice } from '@/components/fields/select';
import { useRelatedSearch, type Related } from '@/components/fields/select-relationship';
import SelectChips from '@/components/fields/select-chips.vue';
import SelectSearchInput from '@/components/fields/select-search-input.vue';
import SelectSearchOptions from '@/components/fields/select-search-options.vue';
import { Combobox } from '@/components/ui/combobox';
import { useListAnnouncement } from '@/lib/use-list-announcement';
import { useTranslator } from '@/lib/i18n';

// A combobox over a related model's records, searched on the server as the user types. It starts with the chosen
// record, labelled by the preloaded label, and loads the first records when it opens. A many-to-many select keeps a
// chip for each chosen record.
const {
    multiple,
    choice,
    value,
    change,
    label,
    labels,
    related: search,
} = defineProps<{
    multiple: boolean;
    choice: Choice;
    value: unknown;
    change: (next: string | string[] | null) => void;
    // The label of the chosen record, as the page preloaded it.
    label?: string;
    // The labels of the chosen records, as the page preloaded them.
    labels: SelectOption[];
    related: Related;
}>();

const t = useTranslator();
const announcement = useListAnnouncement();

const key = computed(() => (multiple || value == null || value === '' ? null : (String(value) as string | null)));
const keys = computed(() => (multiple && Array.isArray(value) ? value.map(String) : []));

// The chosen record keeps its label while the options show the results of another search.
const known = ref<SelectOption[]>(
    multiple ? labels : key.value === null ? [] : [{ value: key.value, label: label ?? key.value }],
);
const found = useRelatedSearch(search, multiple ? [] : known.value);
const every = computed(() => [...known.value, ...found.options.value]);
const labelOfEvery = (option: string) => labelOf(every.value, option);
const isDisabled = (option: string) => choice.disabledOptions.includes(option);
const placeholder = computed(
    () => choice.placeholder ?? choice.messages.searchPrompt ?? t('forms.fields.select.search'),
);

const chosen = (next: string | string[] | null) => {
    // The single select clears as `null`, which is no key.
    if (!multiple) {
        const option = next === null ? undefined : found.options.value.find((candidate) => candidate.value === next);
        if (option) known.value = [option];
        change(next);
        return;
    }
    // The multiple select clears as an empty list.
    if (next === null) return change([]);
    const added = found.options.value.filter(
        (option) => next.includes(option.value) && !known.value.some((other) => other.value === option.value),
    );
    if (added.length > 0) known.value = [...known.value, ...added];
    change(next);
};

// The chips box, which the list's content sits beside.
const anchorEl = ref<HTMLElement | ComponentPublicInstance | null>(null);
const setAnchor = (el: HTMLElement | ComponentPublicInstance | null) => {
    anchorEl.value = el;
};
</script>

<template>
    <Combobox
        v-bind="found.props.value"
        :announcement
        :multiple="multiple || undefined"
        :item-to-label="labelOfEvery"
        :max-selected="multiple ? (choice.maxItems ?? undefined) : undefined"
        :name="choice.name"
        :required="choice.required"
        :disabled="choice.disabled"
        :read-only="choice.readOnly"
        :value="(multiple ? keys : key) as never"
        @update:value="(next: string | string[] | null) => chosen(next)"
    >
        <SelectChips v-if="multiple" :choice="choice" :set-anchor="setAnchor" :label="labelOfEvery" :placeholder />
        <SelectSearchInput v-else :choice="choice" :placeholder />
        <SelectSearchOptions
            :choice="choice"
            :options="found.options.value"
            :is-disabled="isDisabled"
            :anchor="multiple ? anchorEl : undefined"
            :failed="found.failed.value"
            :searched="found.searched.value"
            :total="found.total.value"
        />
    </Combobox>
</template>
