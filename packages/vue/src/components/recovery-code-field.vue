<script setup lang="ts">
import { onMounted } from 'vue';
import { fieldSurface } from '@/components/fields/control-state';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import Input from '@/components/ui/input.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// A recovery code in place of the factor's own, typed by hand, which takes the focus as the page's one control.
const { error, disabled } = defineProps<{ error?: string; disabled: boolean }>();

const t = useTranslator();

onMounted(() => document.getElementById('mfa-recovery-code')?.focus());
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldLabel for="mfa-recovery-code">{{ t('auth.multi_factor.recovery_code') }}</FieldLabel>
        <Input
            id="mfa-recovery-code"
            name="recovery_code"
            autocomplete="off"
            :spellcheck="false"
            required
            :disabled
            :aria-invalid="!!error"
            :class="cn('font-mono', fieldSurface)"
        />
        <FieldError>{{ error }}</FieldError>
    </Field>
</template>
