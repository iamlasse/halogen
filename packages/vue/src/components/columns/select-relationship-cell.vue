<script setup lang="ts">
import { cellState, type SelectColumn } from '@halogenhq/core';
import { Combobox } from '@ui-sdk/vue/combobox';
import { computed, ref, watch } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import CellControl from '@/components/columns/cell-control.vue';
import { useCellWrite } from '@/components/columns/cell-write';
import SelectCellTrigger from '@/components/columns/select-cell-trigger.vue';
import ReadOnlyChoice from '@/components/columns/select-read-only-choice.vue';
import { useRelatedSearch } from '@/components/fields/select-relationship';
import PopupSearch from '@/components/patterns/popup-search.vue';
import ComboboxContent from '@/components/ui/combobox/combobox-content.vue';
import ComboboxEmpty from '@/components/ui/combobox/combobox-empty.vue';
import ComboboxItem from '@/components/ui/combobox/combobox-item.vue';
import ComboboxList from '@/components/ui/combobox/combobox-list.vue';
import { useComboboxAnchor } from '@/components/ui/combobox/index';
import { useListAnnouncement } from '@/lib/use-list-announcement';
import { useTranslator } from '@/lib/i18n';

// What a cleared choice reads as, unless the column has a placeholder of its own.
const DASH = '—';

// A cell's trigger is as narrow as its value, so its popup takes its options' width: at least the trigger's, at most the
// room beside it, where a long label ends in an ellipsis.
const POPUP = 'w-max min-w-(--anchor-width) max-w-(--available-width)';

// Loads the options as it opens, and searches them on the server. The chosen record shows by the label that its row
// carries.
const { column, value, record, write, optionsUrl } = defineProps<
    ColumnCellProps<SelectColumn> & { optionsUrl?: string }
>();

const t = useTranslator();
const announcement = useListAnnouncement();
const { error, save, disabled } = useCellWrite(() => write);
const button = useComboboxAnchor();

const placeholder = computed(() => column.placeholder ?? DASH);
const clearable = computed(() => column.nullable === true && column.withoutSelectablePlaceholder !== true);
const chosen = computed(() => (value === null || value === undefined ? '' : String(value)));
const label = computed(() => cellState(record, column.name)?.label);

// Every record the cell has shown keeps its label, so a failed write's rollback, which restores the key alone, and
// a search whose results leave the chosen record out still name it. A reload's label is the server's for the key
// that the row then holds.
const known = ref<Record<string, string>>(
    chosen.value === '' || label.value === undefined ? {} : { [chosen.value]: label.value },
);
watch(label, (next, previous) => {
    if (next === undefined || chosen.value === '') return;
    if (next !== previous || known.value[chosen.value] === undefined)
        known.value = { ...known.value, [chosen.value]: next };
});

const related = useRelatedSearch({ url: optionsUrl ?? '', preload: false, params: {} }, () =>
    chosen.value === ''
        ? []
        : [{ value: chosen.value, label: known.value[chosen.value] ?? label.value ?? chosen.value }],
);

const labelFor = (key: string): string => {
    if (key === '') return placeholder.value;
    const option = related.options.value.find((candidate) => candidate.value === key)?.label;
    return key === chosen.value
        ? (known.value[key] ?? label.value ?? option ?? key)
        : (option ?? known.value[key] ?? key);
};

// What the combobox reads of each option: its key and the label it goes by. The chosen record stays among them under
// the label the row carries, though a search leaves it out.
const items = computed(() => {
    const found = related.options.value.map((option) => ({ value: option.value, label: labelFor(option.value) }));
    const kept =
        chosen.value !== '' && !found.some((item) => item.value === chosen.value)
            ? [...found, { value: chosen.value, label: labelFor(chosen.value) }]
            : found;
    return [...(clearable.value ? [{ value: '', label: placeholder.value }] : []), ...kept];
});

const choose = (next: string | null) => {
    const key = next ?? '';
    const option = related.options.value.find((candidate) => candidate.value === key);
    if (option) known.value = { ...known.value, [option.value]: option.label };
    if (key !== chosen.value) save(key === '' ? null : key);
};

// The search is the popup's, so it starts empty at each opening: left alone, the combobox fills it with the choice.
const query = ref('');

// Where the focus goes back once the popup closes. A template ref on a component holds the component, not its element.
const focus = () => {
    const anchor = button.value;
    (anchor && '$el' in anchor ? anchor.$el : anchor)?.focus();
};
</script>

<template>
    <ReadOnlyChoice v-if="disabled" :label="labelFor(chosen)" />
    <CellControl v-else :error="error">
        <Combobox
            v-bind="related.props.value"
            :announcement="announcement"
            :value="chosen"
            :query="query"
            :disabled="disabled || optionsUrl === undefined"
            @update:value="choose"
            @update:query="(text: string) => (query = text)"
            @query-change="
                (text: string, details: { reason: string; composing?: boolean }) =>
                    related.props.value.onQueryChange(text, details)
            "
            @open-change="
                (open: boolean) => {
                    related.props.value.onOpenChange(open);
                    if (!open || query === '') return;
                    query = '';
                    related.props.value.onQueryChange('', { reason: 'input-change' });
                }
            "
            @open-change-complete="(open: boolean) => !open && focus()"
        >
            <SelectCellTrigger ref="button" :label="column.label" :value="labelFor(chosen)" :invalid="!!error" />
            <ComboboxContent :anchor="button" :class="POPUP">
                <PopupSearch
                    v-if="column.searchableOptions === true"
                    :label="t('table.filters.search', { label: column.label })"
                    :placeholder="t('forms.fields.select.search')"
                />
                <ComboboxEmpty>
                    <template #default="{ state }">
                        {{
                            state?.loading
                                ? t('forms.fields.select.searching')
                                : related.failed.value
                                  ? t('forms.fields.select.failed')
                                  : t('forms.fields.select.empty')
                        }}
                    </template>
                </ComboboxEmpty>
                <ComboboxList>
                    <ComboboxItem v-for="item in items" :key="item.value" :value="item.value" :label="item.label">
                        <span class="truncate">{{ item.label }}</span>
                    </ComboboxItem>
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    </CellControl>
</template>
