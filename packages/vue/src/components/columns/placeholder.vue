<script setup lang="ts">
import { useTranslator } from '@/lib/i18n';

// A value's place when it is empty: the column's own text, or a dash that a screen reader names. A lazy column's value
// keeps its place elsewhere, until it arrives (see `lazy-placeholder.vue`).
const { text } = defineProps<{ text?: string | null }>();

const t = useTranslator();
</script>

<template>
    <span v-if="text" class="text-muted-foreground">{{ text }}</span>
    <span v-else class="text-muted-foreground" :aria-label="t('values.empty')">—</span>
</template>
