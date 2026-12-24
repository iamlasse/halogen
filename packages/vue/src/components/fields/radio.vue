<script setup lang="ts">
import { descriptionId, errorId, type Radio } from '@halogenhq/core';
import { gridColumns } from '@halogenhq/core/grid';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import ChoiceGrid from '@/components/fields/choice-grid.vue';
import { fieldSurface } from '@/components/fields/control-state';
import { toKey } from '@/components/fields/select';
import Field from '@/components/ui/field/field.vue';
import FieldContent from '@/components/ui/field/field-content.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import RadioGroup from '@/components/ui/radio-group/radio-group.vue';
import RadioGroupItem from '@/components/ui/radio-group/radio-group-item.vue';
import { useTranslator } from '@/lib/i18n';

// The value is the checked option's, a boolean for a `boolean` radio, or `null`, as a select with no choice has.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: Radio;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const t = useTranslator();

const { name, required, inline, boolean, columns, gridDirection } = component;

const options = computed(
    () =>
        component.options ??
        (boolean
            ? [
                  { value: 'true', label: t('values.true') },
                  { value: 'false', label: t('values.false') },
              ]
            : []),
);

const onChange = (next: FormDataConvertible) =>
    change(next === null || next === undefined ? null : boolean && typeof next === 'string' ? next === 'true' : next);
</script>

<template>
    <FieldSet :data-invalid="!!error">
        <FieldHeading :component :id :legend-id="`${id}-legend`" />
        <RadioGroup
            :id
            :name
            :required
            :disabled
            :value="(toKey(value) ?? undefined) as never"
            :aria-labelledby="`${id}-legend`"
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            :class="inline ? 'flex flex-wrap gap-x-6 gap-y-3' : undefined"
            @update:value="onChange"
            @blur="blur"
        >
            <ChoiceGrid
                v-if="columns && !inline"
                :columns="gridColumns(columns)"
                :direction="gridDirection"
                class="gap-3"
            >
                <template v-for="(option, index) in options" :key="option.value">
                    <!-- The field's data-disabled dims the option's label with its radio. -->
                    <Field
                        orientation="horizontal"
                        class="w-auto"
                        :data-disabled="disabled || component.disabledOptions?.includes(option.value) || undefined"
                    >
                        <RadioGroupItem
                            :id="`${id}-${index}`"
                            :value="option.value"
                            :disabled="component.disabledOptions?.includes(option.value) || undefined"
                            :aria-invalid="!!error"
                            :aria-describedby="
                                component.descriptions?.[option.value] ? descriptionId(`${id}-${index}`) : undefined
                            "
                            :class="fieldSurface"
                        />
                        <FieldContent>
                            <FieldLabel :for="`${id}-${index}`" class="font-normal">{{ option.label }}</FieldLabel>
                            <FieldDescription
                                v-if="component.descriptions?.[option.value]"
                                :id="descriptionId(`${id}-${index}`)"
                            >
                                {{ component.descriptions[option.value] }}
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                </template>
            </ChoiceGrid>
            <template v-else>
                <Field
                    v-for="(option, index) in options"
                    :key="option.value"
                    orientation="horizontal"
                    class="w-auto"
                    :data-disabled="disabled || component.disabledOptions?.includes(option.value) || undefined"
                >
                    <RadioGroupItem
                        :id="`${id}-${index}`"
                        :value="option.value"
                        :disabled="component.disabledOptions?.includes(option.value) || undefined"
                        :aria-invalid="!!error"
                        :aria-describedby="
                            component.descriptions?.[option.value] ? descriptionId(`${id}-${index}`) : undefined
                        "
                        :class="fieldSurface"
                    />
                    <FieldContent>
                        <FieldLabel :for="`${id}-${index}`" class="font-normal">{{ option.label }}</FieldLabel>
                        <FieldDescription
                            v-if="component.descriptions?.[option.value]"
                            :id="descriptionId(`${id}-${index}`)"
                        >
                            {{ component.descriptions[option.value] }}
                        </FieldDescription>
                    </FieldContent>
                </Field>
            </template>
        </RadioGroup>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </FieldSet>
</template>
