<script setup lang="ts">
import type { SelectColumn, SelectOption } from '@halogenhq/core';
import { Combobox } from '@ui-sdk/vue/combobox';
import { computed, ref } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import CellControl from '@/components/columns/cell-control.vue';
import { useCellWrite } from '@/components/columns/cell-write';
import SelectCellTrigger from '@/components/columns/select-cell-trigger.vue';
import ReadOnlyChoice from '@/components/columns/select-read-only-choice.vue';
import { fieldSurface } from '@/components/fields/control-state';
import PopupSearch from '@/components/patterns/popup-search.vue';
import ComboboxContent from '@/components/ui/combobox/combobox-content.vue';
import ComboboxEmpty from '@/components/ui/combobox/combobox-empty.vue';
import ComboboxItem from '@/components/ui/combobox/combobox-item.vue';
import ComboboxList from '@/components/ui/combobox/combobox-list.vue';
import { useComboboxAnchor } from '@/components/ui/combobox/index';
import Select from '@/components/ui/select/select.vue';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import { useListAnnouncement } from '@/lib/use-list-announcement';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// What a cleared choice reads as, unless the column has a placeholder of its own.
const DASH = '—';

// A cell's trigger is as narrow as its value, so its popup takes its options' width: at least the trigger's, at most the
// room beside it, where a long label ends in an ellipsis.
const POPUP = 'w-max min-w-(--anchor-width) max-w-(--available-width)';

const { column, value, write } = defineProps<ColumnCellProps<SelectColumn>>();

const t = useTranslator();
const announcement = useListAnnouncement();
const { error, save, disabled } = useCellWrite(() => write);
const button = useComboboxAnchor();
// The search is the popup's, so it starts empty at each opening: left alone, the combobox fills it with the choice.
const query = ref('');

// Where the focus goes back once the popup closes. A template ref on a component holds the component, not its element.
const focus = () => {
    const anchor = button.value;
    (anchor && '$el' in anchor ? anchor.$el : anchor)?.focus();
};

const placeholder = computed(() => column.placeholder ?? DASH);
const clearable = computed(() => column.nullable === true && column.withoutSelectablePlaceholder !== true);
const chosen = computed(() => (value === null || value === undefined ? '' : String(value)));
const isDisabled = (option: string) => column.disabledOptions?.includes(option) ?? false;

// What the combobox and the select read of each option: its key, its label and whether the user may choose it. A
// cleared choice is the first, where the column lets one go.
const items = computed(() =>
    [...(clearable.value ? [{ value: '', label: placeholder.value }] : []), ...(column.options ?? [])].map(
        ({ value: key, label }: SelectOption) => ({ value: key, label, disabled: isDisabled(key) }),
    ),
);
const labelOf = (key: string) => items.value.find((item) => item.value === key)?.label ?? placeholder.value;

const choose = (next: string | null) => {
    const key = next ?? '';
    if (key !== chosen.value) save(key === '' ? null : key);
};
</script>

<template>
    <ReadOnlyChoice v-if="disabled" :label="labelOf(chosen)" />
    <CellControl v-else-if="column.searchableOptions === true" :error="error">
        <Combobox
            :announcement="announcement"
            :items="items"
            :value="chosen"
            :query="query"
            @update:query="(text: string) => (query = text)"
            @open-change="(open: boolean) => open && (query = '')"
            @update:value="choose"
            @open-change-complete="(open: boolean) => !open && focus()"
        >
            <SelectCellTrigger ref="button" :label="column.label" :value="labelOf(chosen)" :invalid="!!error" />
            <ComboboxContent :anchor="button" :class="POPUP">
                <PopupSearch
                    :label="t('table.filters.search', { label: column.label })"
                    :placeholder="t('forms.fields.select.search')"
                />
                <ComboboxEmpty>{{ t('forms.fields.select.empty') }}</ComboboxEmpty>
                <ComboboxList>
                    <ComboboxItem
                        v-for="item in items"
                        :key="item.value"
                        :value="item.value"
                        :label="item.label"
                        :disabled="item.disabled"
                    >
                        <span class="truncate">{{ item.label }}</span>
                    </ComboboxItem>
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    </CellControl>
    <CellControl v-else :error="error">
        <Select :items="items" :value="chosen" :disabled="disabled" @update:value="choose">
            <SelectTrigger
                size="sm"
                :aria-label="column.label"
                :aria-invalid="!!error"
                :class="cn('w-full', fieldSurface)"
            >
                <SelectValue>
                    <span class="truncate">{{ labelOf(chosen) }}</span>
                </SelectValue>
            </SelectTrigger>
            <SelectContent :class="POPUP">
                <SelectItem
                    v-for="item in items"
                    :key="item.value"
                    :value="item.value"
                    :disabled="isDisabled(item.value)"
                >
                    {{ item.label }}
                </SelectItem>
            </SelectContent>
        </Select>
    </CellControl>
</template>
