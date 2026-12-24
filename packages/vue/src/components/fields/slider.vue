<script setup lang="ts">
import { errorId, type Slider } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import {
    Slider as SliderRoot,
    SliderControl,
    SliderIndicator,
    SliderThumb,
    SliderTrack,
    SliderValue,
} from '@ui-sdk/vue/slider';
import { computed } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import { useTranslator } from '@/lib/i18n';

// A nullable column's empty value shows the thumbs at the ends until one moves. It composes UI SDK's slider parts in
// the registry slider's look, since each thumb's range input needs a name of its own and the label sits above the
// track.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: Slider;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const t = useTranslator();

const { label, minValue, maxValue, step, range } = component;

const shown = computed(() =>
    range
        ? Array.isArray(value) && value.length === 2
            ? value.map(Number)
            : [minValue, maxValue]
        : typeof value === 'number'
          ? value
          : minValue,
);
const thumbs = computed(() =>
    range ? [t('forms.fields.slider.low', { label }), t('forms.fields.slider.high', { label })] : [label],
);
</script>

<template>
    <Field :data-invalid="!!error">
        <SliderRoot
            :id
            :value="shown as never"
            :min="minValue"
            :max="maxValue"
            :step="step ?? undefined"
            :required="component.required"
            :disabled
            :read-only="component.readOnly ?? undefined"
            thumb-alignment="edge"
            class="flex w-full flex-col gap-3"
            @update:value="(next: unknown) => change(next as FormDataConvertible)"
            @value-commit="blur?.()"
        >
            <div class="flex items-center justify-between gap-2">
                <FieldHeading :component :id />
                <SliderValue class="text-sm text-muted-foreground tabular-nums" />
            </div>
            <SliderControl
                class="relative flex w-full touch-none items-center py-2 select-none data-disabled:opacity-50"
            >
                <SliderTrack class="relative h-1 w-full grow overflow-hidden rounded-full bg-muted select-none">
                    <SliderIndicator class="h-full bg-primary select-none" />
                </SliderTrack>
                <SliderThumb
                    v-for="(name, index) in thumbs"
                    :key="index"
                    :index="index"
                    :aria-label="name"
                    :aria-describedby="ariaDescribedBy"
                    :data-invalid="error ? '' : undefined"
                    class="relative block size-4 shrink-0 rounded-full border border-ring bg-background ring-ring/50 transition-shadow select-none hit-area hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 data-disabled:pointer-events-none data-invalid:border-danger"
                />
            </SliderControl>
        </SliderRoot>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
