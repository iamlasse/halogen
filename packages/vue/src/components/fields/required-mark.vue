<script setup lang="ts">
import { useTranslator } from '@/lib/i18n';

const t = useTranslator();
</script>

<template>
    <!-- Assistive technology skips the asterisk and reads "required". -->
    <span aria-hidden="true" class="text-sm leading-none font-medium text-danger-text">*</span>
    <span class="sr-only">{{ t('forms.fields.required') }}</span>
</template>
