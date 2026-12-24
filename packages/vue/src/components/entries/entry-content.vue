<script setup lang="ts">
import type { EntryComponent, IconEntry, KeyValueEntry, ColorEntry, TextEntry } from '@halogenhq/core';
import { computed } from 'vue';
import ColorEntryView from '@/components/entries/color-entry.vue';
import IconEntryView from '@/components/entries/icon-entry.vue';
import KeyValueEntryView from '@/components/entries/key-value-entry.vue';
import TextEntryView from '@/components/entries/text-entry.vue';

// shortcut: the image, code and repeatable entries draw with the slices after this one, and a custom entry's host
// component with the pages that host it.
const { component, value } = defineProps<{ component: EntryComponent; value: unknown }>();

const textComponent = computed(() => (component.component === 'TextEntry' ? (component as TextEntry) : undefined));
const iconComponent = computed(() => (component.component === 'IconEntry' ? (component as IconEntry) : undefined));
const colorComponent = computed(() => (component.component === 'ColorEntry' ? (component as ColorEntry) : undefined));
const keyValueComponent = computed(() =>
    component.component === 'KeyValueEntry' ? (component as KeyValueEntry) : undefined,
);
</script>

<template>
    <IconEntryView v-if="iconComponent" :component="iconComponent" :value />
    <ColorEntryView v-else-if="colorComponent" :component="colorComponent" :value />
    <KeyValueEntryView v-else-if="keyValueComponent" :component="keyValueComponent" :value />
    <TextEntryView v-else-if="textComponent" :component="textComponent" :value />
</template>
