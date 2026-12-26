<script setup lang="ts">
import { useTranslator } from '@/lib/i18n';

// The locale that a translatable value came from where the shown content locale has none, beside the value.
const { locale } = defineProps<{ locale: string }>();

const t = useTranslator();
</script>

<template>
    <span
        data-halogen-fallback-locale=""
        :title="t('forms.locales.fallback', { locale })"
        class="inline-flex shrink-0 rounded-sm border px-1 text-xs text-muted-foreground uppercase"
    >
        <span aria-hidden="true">{{ locale }}</span>
        <span class="sr-only">{{ t('forms.locales.fallback', { locale }) }}</span>
    </span>
</template>
