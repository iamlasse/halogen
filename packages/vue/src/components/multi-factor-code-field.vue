<script setup lang="ts">
import type { OneTimeCodeInput } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed, ref } from 'vue';
import OneTimeCodeField from '@/components/fields/one-time-code-input.vue';
import { useTranslator } from '@/lib/i18n';

// `code` in the form, which phones and password managers fill, and which submits the form once the last digit is in.
const { length, error, disabled } = defineProps<{
    length: number;
    error?: string;
    disabled: boolean;
}>();

const t = useTranslator();
const code = ref('');
const component = computed(
    () =>
        ({
            name: 'code',
            label: t('auth.multi_factor.code'),
            required: true,
            length,
            submitOnCompletion: true,
            autofocus: true,
        }) as OneTimeCodeInput,
);

const write = (next: FormDataConvertible) => (code.value = next == null ? '' : String(next));
</script>

<template>
    <OneTimeCodeField :component :value="code" :change="write" id="mfa-code" :error :disabled />
</template>
