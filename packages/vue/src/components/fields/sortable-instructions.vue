<script setup lang="ts">
import { useTranslator } from '@/lib/i18n';

// Every handle of a list points to them by `id`, for screen readers alone.
defineProps<{ id: string }>();

const t = useTranslator();
</script>

<template>
    <span :id hidden>{{ t('forms.fields.sortable.instructions') }}</span>
</template>
