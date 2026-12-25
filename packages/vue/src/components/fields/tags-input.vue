<script setup lang="ts">
import { isBlankText, trim, colorClass, errorId, type SplitKey, type TagsInput } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { Combobox, ComboboxValue } from '@/components/ui/combobox';
import ComboboxContent from '@/components/ui/combobox/combobox-content.vue';
import ComboboxItem from '@/components/ui/combobox/combobox-item.vue';
import ComboboxList from '@/components/ui/combobox/combobox-list.vue';
import { ArrowLeftIcon, ArrowRightIcon } from '@lucide/vue';
import { computed, h, ref, useId } from 'vue';
import { chipsBox, controlState } from '@/components/fields/control-state';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import SortableHandle from '@/components/fields/sortable-handle.vue';
import SortableInstructions from '@/components/fields/sortable-instructions.vue';
import SortableItem from '@/components/fields/sortable-item.vue';
import SortableList from '@/components/fields/sortable-list.vue';
import ChipRemove from '@/components/patterns/chip-remove.vue';
import Button from '@/components/ui/button.vue';
import ComboboxChips from '@/components/ui/combobox/combobox-chips.vue';
import ComboboxChipsInput from '@/components/ui/combobox/combobox-chips-input.vue';
import ComboboxChipPart from '@/components/ui/combobox/combobox-chip.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The list closes as the person moves on from the input, which keeps the text they typed.
const LEAVING = new Set<string>(['focus-out', 'outside-press', 'window-blur']);

const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: TagsInput;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const t = useTranslator();

const { name, placeholder, separator, suggestions, readOnly, tagPrefix, tagSuffix, splitKeys, maxItems } = component;
const tags = computed(() => (Array.isArray(value) ? value.map(String) : []));
const query = ref('');
const editable = computed(() => !disabled && !readOnly);
const sortable = computed(() => editable.value && !!component.reorderable);
// Every handle of the list points at the instructions by this id, for screen readers alone.
const instructions = useId();
// The chips box, which the dropdown is anchored to: an anchored dropdown lays its list out for chips.
const chipsEl = ref<HTMLElement | null>(null);
const setChips = (el: unknown) => {
    chipsEl.value = ((el as { $el?: HTMLElement } | null)?.$el ?? el) as HTMLElement | null;
};

const move = (chosen: string[], index: number, to: number) => {
    const next = [...chosen];
    next.splice(to, 0, ...next.splice(index, 1));
    change(next);
};

// A chip of one tag: its handle in a list that reorders, the tag between its prefix and suffix, the buttons that move
// it when the field asks for them, and its remove while the user can change the list.
const chip = (tag: string, chosen: string[]) => {
    const index = chosen.indexOf(tag);
    const withButtons = sortable.value && !!component.reorderableWithButtons;
    const body = [
        sortable.value ? h(SortableHandle, { value: tag, label: tag, instructions, size: 'icon-xs' }) : null,
        tagPrefix,
        tag,
        tagSuffix,
        withButtons
            ? [
                  h(
                      Button,
                      {
                          type: 'button',
                          variant: 'ghost',
                          size: 'icon-xs',
                          disabled: index === 0,
                          'aria-label': t('forms.fields.tags.move_back', { label: tag }),
                          onClick: () => move(chosen, index, index - 1),
                      },
                      () => h(ArrowLeftIcon, { 'aria-hidden': 'true', class: 'rtl:rotate-180' }),
                  ),
                  h(
                      Button,
                      {
                          type: 'button',
                          variant: 'ghost',
                          size: 'icon-xs',
                          disabled: index === chosen.length - 1,
                          'aria-label': t('forms.fields.tags.move_forward', { label: tag }),
                          onClick: () => move(chosen, index, index + 1),
                      },
                      () => h(ArrowRightIcon, { 'aria-hidden': 'true', class: 'rtl:rotate-180' }),
                  ),
              ]
            : null,
        editable.value ? h(ChipRemove, { label: t('forms.fields.tags.remove', { label: tag }) }) : null,
    ];
    const look = cn(
        component.color ? colorClass(component.color, 'subtle') : 'bg-secondary',
        sortable.value && 'ps-0',
        // The registry dims and locks a chip that holds a disabled button, as a disabled field's chips do; a move
        // button disabled at either end of the list leaves its chip as it is.
        withButtons && 'has-disabled:pointer-events-auto has-disabled:cursor-auto has-disabled:opacity-100',
    );
    const chipPart = h(ComboboxChipPart, { value: tag, showRemove: false, class: look }, () => body);
    // The list draws its items in the order a move shows while an item is up, so a chip finds its place by its tag.
    // React renders the chip as the sortable item's own element. UI SDK's vue edition finds a part's element by its
    // slot name, which one element can carry for only one part, so the item stays the chip's own box here.
    return sortable.value ? h(SortableItem, { key: tag, value: tag }, () => chipPart) : chipPart;
};

// Splits `typed` at the separator, and keeps `rest` in the input.
const add = (typed: string, rest = '') => {
    const added = (separator ? typed.split(separator) : [typed])
        .map(trim)
        .filter((tag, index, all) => tag !== '' && !tags.value.includes(tag) && all.indexOf(tag) === index)
        .slice(0, maxItems == null ? undefined : Math.max(0, maxItems - tags.value.length));
    query.value = rest;
    if (added.length > 0) change([...tags.value, ...added]);
};
const split = (event: globalThis.KeyboardEvent) => {
    if (event.isComposing || !splitKeys?.includes(event.key as SplitKey)) return;
    if (event.key === 'Tab' && isBlankText(query.value)) return;
    event.preventDefault();
    add(query.value);
};
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <Combobox
            multiple
            allow-custom-value
            :name
            :value="tags as never"
            :query="query"
            :disabled
            :read-only="readOnly ?? undefined"
            @update:value="
                (next: string[]) => {
                    if (maxItems == null || next.length <= maxItems) change(next);
                }
            "
            @query-change="
                (typed: string, details: { reason: string; composing?: boolean }) => {
                    if (LEAVING.has(details.reason)) return add(query);
                    const end = separator && !details.composing ? typed.lastIndexOf(separator) : -1;
                    if (!separator || end < 0) return (query = typed);
                    add(typed.slice(0, end), typed.slice(end + separator.length));
                }
            "
        >
            <ComboboxChips :ref="setChips" :class="cn(chipsBox, controlState({ readOnly, disabled }))">
                <ComboboxValue>
                    <template #default="{ value: chosen }">
                        <SortableList
                            v-if="sortable"
                            :keys="chosen as string[]"
                            orientation="grid"
                            class="contents"
                            @reorder="(keys: string[]) => change(keys)"
                        >
                            <template #default="{ order }">
                                <component
                                    :is="chip(tag, chosen as string[])"
                                    v-for="tag in order as string[]"
                                    :key="tag"
                                />
                            </template>
                        </SortableList>
                        <template v-else>
                            <component
                                :is="chip(tag, chosen as string[])"
                                v-for="tag in chosen as string[]"
                                :key="tag"
                            />
                        </template>
                    </template>
                </ComboboxValue>
                <ComboboxChipsInput
                    :id
                    :placeholder="editable ? (placeholder ?? t('forms.fields.tags.placeholder')) : undefined"
                    enterkeyhint="enter"
                    class="placeholder:text-muted-foreground max-md:text-base"
                    :aria-invalid="!!error"
                    :aria-describedby="ariaDescribedBy"
                    @keydown="split"
                    @blur="blur"
                />
            </ComboboxChips>
            <ComboboxContent :anchor="chipsEl">
                <ComboboxList>
                    <ComboboxItem v-for="suggestion in suggestions ?? []" :key="suggestion" :value="suggestion">
                        {{ suggestion }}
                    </ComboboxItem>
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
        <SortableInstructions v-if="sortable" :id="instructions" />
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
