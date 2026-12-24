<script setup lang="ts">
import { useTranslator } from '@/lib/i18n';

// shortcut: only the place itself ports; the lazy column's skeleton place comes with the table's lazy columns.
const { text } = defineProps<{ text?: string | null }>();

const t = useTranslator();
</script>

<template>
    <span v-if="text" class="text-muted-foreground">{{ text }}</span>
    <span v-else class="text-muted-foreground" :aria-label="t('values.empty')">—</span>
</template>
