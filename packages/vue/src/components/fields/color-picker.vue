<script setup lang="ts">
import { errorId, type ColorFormat, type ColorPicker } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { parseColor } from '@ui-sdk/vue/color';
import {
    ColorPickerArea,
    ColorPickerAreaCanvas,
    ColorPickerAreaThumb,
    ColorPicker as ColorPickerRoot,
    ColorPickerSlider,
    ColorPickerSliderThumb,
    ColorPickerSwatch,
    ColorPickerSwatches,
    ColorPickerSwatchItem,
} from '@ui-sdk/vue/color-picker';
import { XIcon } from '@lucide/vue';
import type { ComponentPublicInstance } from 'vue';
import { computed, ref } from 'vue';
import { controlState, groupControlState } from '@/components/fields/control-state';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupButton from '@/components/ui/input-group/input-group-button.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// As the server's rule for a hex color checks it.
const HEX = '#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})';

// The space whose channels the picker edits for each format, which writes the value in that format.
const SPACES = { hex: 'hsv', rgb: 'srgb', hsl: 'hsl', oklch: 'oklch' } as const satisfies Record<ColorFormat, string>;

// The color that the picker's parts start from while the input holds none.
const START = { hex: '#808080', rgb: 'rgb(128 128 128)', hsl: 'hsl(0 0% 50%)', oklch: 'oklch(0.6 0 0)' };

// The input is the field's own, beside UI SDK's color picker, so that it may stay empty.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: ColorPicker;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { name, required, placeholder, readOnly, nullable, alpha, swatches } = component;
const format = (component.format ?? 'hex') as ColorFormat;
const t = useTranslator();

const text = computed(() => (typeof value === 'string' ? value : ''));
const color = computed(() => (parseColor(text.value) ? text.value : null));
const write = (next: string) => change(nullable && next === '' ? null : next);

// The picker opens under the whole field, not under the swatch inside it.
const groupEl = ref<HTMLElement | null>(null);
const setGroup = (el: Element | ComponentPublicInstance | null) => {
    groupEl.value =
        ((el as ComponentPublicInstance | null)?.$el as HTMLElement | undefined) ?? (el as HTMLElement | null);
};
const showsClear = computed(() => nullable && text.value !== '' && !readOnly);
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <InputGroup
            :ref="setGroup"
            :aria-disabled="disabled || undefined"
            :class="cn('h-control', controlState({ readOnly, disabled }))"
        >
            <InputGroupAddon align="inline-start">
                <ColorPickerRoot
                    :value="color ?? START[format]"
                    :space="SPACES[format]"
                    :disabled
                    :read-only="readOnly ?? undefined"
                    :aria-label="component.label"
                    @update:value="(next: string) => write(next)"
                >
                    <Popover>
                        <!-- 24px, the smallest target WCAG 2.2 allows (2.5.8). -->
                        <PopoverTrigger
                            :aria-label="t('forms.fields.color.pick')"
                            :aria-controls="id"
                            :disabled
                            class="relative block size-6 shrink-0 cursor-pointer overflow-hidden rounded-sm border border-border disabled:cursor-not-allowed"
                        >
                            <ColorPickerSwatch v-if="color" class="absolute inset-0 bg-(--color-picker-color)" />
                            <span
                                v-else
                                aria-hidden="true"
                                :title="t('forms.fields.color.empty')"
                                class="absolute inset-0 swatch-none"
                            />
                        </PopoverTrigger>
                        <PopoverContent :anchor="groupEl" align="start" class="w-64">
                            <ColorPickerArea
                                :aria-label="t('forms.fields.color.area', { label: component.label })"
                                class="relative h-36 w-full rounded-md bg-(image:--color-area-background)"
                            >
                                <ColorPickerAreaCanvas v-if="format === 'oklch'" class="absolute inset-0" />
                                <ColorPickerAreaThumb
                                    class="size-4 rounded-full border-2 border-white bg-(--color-picker-color) shadow-sm"
                                />
                            </ColorPickerArea>
                            <ColorPickerSlider
                                channel="hue"
                                :aria-label="t('forms.fields.color.hue')"
                                class="relative h-3 w-full rounded-full bg-(image:--color-slider-background)"
                            >
                                <ColorPickerSliderThumb
                                    class="size-4 rounded-full border-2 border-white bg-(--color-picker-color) shadow-sm"
                                />
                            </ColorPickerSlider>
                            <ColorPickerSlider
                                v-if="alpha"
                                channel="alpha"
                                :aria-label="t('forms.fields.color.alpha')"
                                class="relative h-3 w-full rounded-full alpha-track"
                            >
                                <ColorPickerSliderThumb
                                    class="size-4 rounded-full border-2 border-white bg-(--color-picker-color) shadow-sm"
                                />
                            </ColorPickerSlider>
                            <ColorPickerSwatches
                                v-if="swatches?.length"
                                :aria-label="t('forms.fields.color.swatches')"
                                class="flex flex-wrap gap-1.5"
                            >
                                <ColorPickerSwatchItem
                                    v-for="swatch in swatches"
                                    :key="swatch"
                                    :value="swatch"
                                    class="size-6 cursor-pointer rounded-sm border border-border bg-(--color-picker-color) data-[selected]:ring-2 data-[selected]:ring-ring"
                                />
                            </ColorPickerSwatches>
                        </PopoverContent>
                    </Popover>
                </ColorPickerRoot>
            </InputGroupAddon>
            <InputGroupInput
                :id
                :name
                :model-value="text"
                :required
                :disabled
                :read-only="readOnly ?? undefined"
                :placeholder="placeholder ?? START[format]"
                :pattern="format === 'hex' ? HEX : undefined"
                :spellcheck="false"
                autocomplete="off"
                :aria-invalid="!!error"
                :aria-describedby="ariaDescribedBy"
                :class="cn('font-mono', groupControlState({ disabled }))"
                @update:model-value="(next: string | undefined) => write(next ?? '')"
                @blur="blur"
            />
            <InputGroupAddon v-if="showsClear" align="inline-end">
                <InputGroupButton
                    size="icon-xs"
                    :aria-label="t('forms.fields.color.clear')"
                    :aria-controls="id"
                    :disabled
                    @click="write('')"
                >
                    <XIcon />
                </InputGroupButton>
            </InputGroupAddon>
        </InputGroup>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
