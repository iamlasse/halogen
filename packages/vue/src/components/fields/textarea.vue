<script setup lang="ts">
import { errorId, textValue, type Textarea } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { controlState } from '@/components/fields/control-state';
import FieldError from '@/components/ui/field/field-error.vue';
import Field from '@/components/ui/field/field.vue';
import TextareaControl from '@/components/ui/textarea.vue';
import { cn } from '@/lib/cn';

// `withoutGrammarly` asks Grammarly's extension, by the attributes that it reads, to leave the field alone.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: Textarea;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { name, required, placeholder, maxLength, minLength, autosize, readOnly, cols, withoutGrammarly } = component;
const grammarly: Record<string, string> = withoutGrammarly
    ? { 'data-gramm': 'false', 'data-gramm_editor': 'false', 'data-enable-grammarly': 'false' }
    : {};
const rows = computed(() => component.rows ?? 4);
const shown = computed(() => (value == null ? '' : String(value)));

const onType = (text: string | undefined) => change(textValue(component, text ?? ''));
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <TextareaControl
            v-bind="grammarly"
            :id
            :name
            :required
            :disabled
            :placeholder
            :readonly="readOnly ?? undefined"
            :maxlength="maxLength ?? undefined"
            :minlength="minLength ?? undefined"
            :rows="rows"
            :cols="cols ?? undefined"
            :model-value="shown"
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            :class="
                cn(
                    autosize ? 'field-sizing-content' : 'min-h-0 field-sizing-fixed',
                    cols && 'w-auto max-w-full',
                    controlState({ readOnly, disabled }),
                )
            "
            :style="autosize ? { minHeight: `calc(${rows}lh + 1rem + 2px)` } : undefined"
            @update:model-value="onType"
            @blur="blur"
        />
        <!-- `min-h` keeps the rows while the content sizes the field; a fixed field sizes by `rows`. -->
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
