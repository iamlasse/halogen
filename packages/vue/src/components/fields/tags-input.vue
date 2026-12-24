<script setup lang="ts">
import { isBlankText, trim, colorClass, errorId, type SplitKey, type TagsInput } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import {
    Combobox,
    ComboboxChips,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    ComboboxValue,
} from '@ui-sdk/vue/combobox';
import { computed, ref } from 'vue';
import { chipsBox, controlState } from '@/components/fields/control-state';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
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
            <ComboboxChips :class="cn(chipsBox, controlState({ readOnly, disabled }))">
                <ComboboxValue>
                    <template #default="{ value: chosen }">
                        <!-- The chips' order the sortable slice reorders; without it a chip holds its place, and its
                             remove still takes it out. -->
                        <ComboboxChipPart
                            v-for="tag in chosen as string[]"
                            :key="tag"
                            :value="tag"
                            :show-remove="editable"
                            :remove-label="t('forms.fields.tags.remove', { label: tag })"
                            :class="
                                cn(
                                    component.color ? colorClass(component.color, 'subtle') : 'bg-secondary',
                                    sortable && 'ps-0',
                                )
                            "
                        >
                            {{ tagPrefix }}{{ tag }}{{ tagSuffix }}
                        </ComboboxChipPart>
                    </template>
                </ComboboxValue>
                <ComboboxInput
                    :id
                    :placeholder="editable ? (placeholder ?? t('forms.fields.tags.placeholder')) : undefined"
                    enterkeyhint="enter"
                    class="bg-transparent placeholder:text-muted-foreground max-md:text-base"
                    :aria-invalid="!!error"
                    :aria-describedby="ariaDescribedBy"
                    @keydown="split"
                    @blur="blur"
                />
            </ComboboxChips>
            <ComboboxContent>
                <ComboboxList>
                    <ComboboxItem v-for="suggestion in suggestions ?? []" :key="suggestion" :value="suggestion">
                        {{ suggestion }}
                    </ComboboxItem>
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
