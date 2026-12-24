<script setup lang="ts">
import { provide, toRef, type ComputedRef } from 'vue';
import { PANEL_CONTEXT, panelContext, type Locale } from '@/lib/panel-context';

// A subtree that speaks `locale` instead of the page's: the leaving prompt asks in the locale of the form whose
// changes it asks about.
const { locale } = defineProps<{ locale: Locale }>();

const context = panelContext();
provide(PANEL_CONTEXT, { ...context, locale: toRef(() => locale) as ComputedRef<Locale> });
</script>

<template>
    <slot />
</template>
