<script setup lang="ts">
import {
    trim,
    descriptionId,
    errorId,
    type CheckboxList,
    type CheckboxListOptions,
    type SelectOption,
} from '@halogenhq/core';
import { gridColumns } from '@halogenhq/core/grid';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed, ref } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import ChoiceGrid from '@/components/fields/choice-grid.vue';
import { controlState, fieldSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import Checkbox from '@/components/ui/checkbox.vue';
import Field from '@/components/ui/field/field.vue';
import FieldContent from '@/components/ui/field/field-content.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import Input from '@/components/ui/input.vue';
import { useJson } from '@/lib/http';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The list of checkboxes: the field's own options, searched and bulk-toggled on the spot. A relationship's options,
// and a related value's for the record that `recordKey` names, load under the resource's URL.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled, optionsUrl, recordKey } = defineProps<{
    component: CheckboxList;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
    optionsUrl?: string;
    recordKey?: string;
}>();

const { bulkToggleable, searchable, maxItems } = component;
const t = useTranslator();

// A relationship answers its records as options, and a related value the options of the record with their groups and
// the disabled ones.
const loads = computed(() => component.relationship !== undefined || component.recordOptions === true);
const choices = useJson<SelectOption[] | CheckboxListOptions>(
    computed(() =>
        loads.value && optionsUrl ? `${optionsUrl}/fields/${encodeURIComponent(component.name)}/options` : null,
    ),
    {
        params: computed(() =>
            component.recordOptions && recordKey !== undefined ? { record: recordKey } : undefined,
        ),
    },
);
const loaded = computed(() => {
    if (!loads.value || !optionsUrl) return null;
    const answer: Partial<CheckboxListOptions> = Array.isArray(choices.data.value)
        ? { options: choices.data.value }
        : (choices.data.value ?? {});
    return {
        options: answer.options ?? [],
        optionGroups: answer.optionGroups ?? [],
        disabledOptions: answer.disabledOptions ?? [],
        // The options have come, or failed to.
        settled: !choices.loading.value,
        failed: choices.error.value !== undefined,
    };
});

const search = ref('');
const query = computed(() => trim(search.value).toLocaleLowerCase());
const matches = (options: SelectOption[]) =>
    query.value ? options.filter((option) => option.label.toLocaleLowerCase().includes(query.value)) : options;

const options = computed(() => matches(loaded.value?.options ?? component.options ?? []));
const groups = computed(() =>
    (loaded.value?.optionGroups ?? component.optionGroups ?? [])
        .map((group) => ({ ...group, options: matches(group.options) }))
        .filter((group) => group.options.length > 0),
);
const descriptions = computed(() => component.descriptions ?? {});
const disabledOptions = computed(() => new Set(loaded.value?.disabledOptions ?? component.disabledOptions ?? []));
const shownOptions = computed(() => [...options.value, ...groups.value.flatMap((group) => group.options)]);
const checked = computed(() => (Array.isArray(value) ? value.map(String) : []));
const enabled = computed(() => shownOptions.value.filter((option) => !disabledOptions.value.has(option.value)));
const shown = computed(() => new Set(enabled.value.map((option) => option.value)));
const allChecked = computed(
    () => enabled.value.length > 0 && enabled.value.every((option) => checked.value.includes(option.value)),
);
const full = computed(() => maxItems != null && checked.value.length >= maxItems);

const check = (key: string, on: boolean) =>
    change(
        on ? [...checked.value.filter((other) => other !== key), key] : checked.value.filter((other) => other !== key),
    );
const checkAll = () =>
    change(
        allChecked.value
            ? checked.value.filter((key) => !shown.value.has(key))
            : [
                  ...checked.value,
                  ...enabled.value.map((option) => option.value).filter((key) => !checked.value.includes(key)),
              ],
    );
</script>

<template>
    <FieldSet :data-invalid="!!error">
        <FieldHeading :component :id :legend-id="`${id}-legend`" />
        <Input
            v-if="searchable"
            type="search"
            :model-value="search"
            :placeholder="t('forms.fields.select.search')"
            :aria-label="t('forms.fields.checkbox_list.search', { label: component.label })"
            :aria-controls="`${id}-options`"
            :disabled
            :class="cn('h-control', controlState({ disabled }))"
            @update:model-value="(next: string | undefined) => (search = next ?? '')"
        />
        <Button
            v-if="bulkToggleable && enabled.length > 0 && maxItems == null"
            type="button"
            variant="link"
            size="sm"
            class="h-auto self-start p-0 text-primary-text link-underline"
            :disabled
            @click="checkAll"
        >
            {{ allChecked ? t('forms.fields.checkbox_list.deselect_all') : t('forms.fields.checkbox_list.select_all') }}
        </Button>
        <div
            :id="`${id}-options`"
            role="group"
            :aria-labelledby="`${id}-legend`"
            :aria-describedby="ariaDescribedBy"
            class="flex flex-col gap-4"
        >
            <ChoiceGrid
                v-if="options.length > 0"
                :columns="gridColumns(component.columns ?? {})"
                :direction="component.gridDirection"
                class="gap-3"
            >
                <template v-for="option in options" :key="option.value">
                    <!-- The first checkbox has the field's id, which a failed save focuses. -->
                    <Field orientation="horizontal">
                        <Checkbox
                            :id="shownOptions.indexOf(option) === 0 ? id : `${id}-${shownOptions.indexOf(option)}`"
                            :checked="checked.includes(option.value)"
                            :disabled="
                                disabled ||
                                disabledOptions.has(option.value) ||
                                (full && !checked.includes(option.value))
                            "
                            :aria-invalid="!!error"
                            :aria-describedby="
                                (descriptions[option.value] ?? option.description)
                                    ? descriptionId(`${id}-${shownOptions.indexOf(option)}`)
                                    : undefined
                            "
                            :class="fieldSurface"
                            @update:checked="(on: unknown) => check(option.value, on === true)"
                            @blur="blur"
                        />
                        <FieldContent>
                            <FieldLabel
                                :for="shownOptions.indexOf(option) === 0 ? id : `${id}-${shownOptions.indexOf(option)}`"
                                class="font-normal"
                            >
                                {{ option.label }}
                            </FieldLabel>
                            <FieldDescription
                                v-if="descriptions[option.value] ?? option.description"
                                :id="descriptionId(`${id}-${shownOptions.indexOf(option)}`)"
                            >
                                {{ descriptions[option.value] ?? option.description }}
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                </template>
            </ChoiceGrid>
            <div v-for="(group, index) in groups" :key="index" class="flex flex-col gap-2">
                <p :id="`${id}-group-${index}`" class="text-sm font-medium text-muted-foreground">{{ group.label }}</p>
                <ChoiceGrid
                    role="group"
                    :aria-labelledby="`${id}-group-${index}`"
                    :columns="gridColumns(component.columns ?? {})"
                    :direction="component.gridDirection"
                    class="gap-3"
                >
                    <Field v-for="option in group.options" :key="option.value" orientation="horizontal">
                        <Checkbox
                            :id="shownOptions.indexOf(option) === 0 ? id : `${id}-${shownOptions.indexOf(option)}`"
                            :checked="checked.includes(option.value)"
                            :disabled="
                                disabled ||
                                disabledOptions.has(option.value) ||
                                (full && !checked.includes(option.value))
                            "
                            :aria-invalid="!!error"
                            :aria-describedby="
                                (descriptions[option.value] ?? option.description)
                                    ? descriptionId(`${id}-${shownOptions.indexOf(option)}`)
                                    : undefined
                            "
                            :class="fieldSurface"
                            @update:checked="(on: unknown) => check(option.value, on === true)"
                            @blur="blur"
                        />
                        <FieldContent>
                            <FieldLabel
                                :for="shownOptions.indexOf(option) === 0 ? id : `${id}-${shownOptions.indexOf(option)}`"
                                class="font-normal"
                            >
                                {{ option.label }}
                            </FieldLabel>
                            <FieldDescription
                                v-if="descriptions[option.value] ?? option.description"
                                :id="descriptionId(`${id}-${shownOptions.indexOf(option)}`)"
                            >
                                {{ descriptions[option.value] ?? option.description }}
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                </ChoiceGrid>
            </div>
        </div>
        <FieldDescription v-if="query && shownOptions.length === 0" role="status">
            {{ t('forms.fields.checkbox_list.empty') }}
        </FieldDescription>
        <FieldDescription v-if="loaded?.settled && !loaded.failed && !query && shownOptions.length === 0">
            {{ t('forms.fields.select.empty') }}
        </FieldDescription>
        <FieldDescription v-if="loaded?.failed" role="alert">{{ t('forms.fields.select.failed') }}</FieldDescription>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </FieldSet>
</template>
