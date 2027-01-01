<script setup lang="ts">
import type {
    CodeEntry,
    ColorEntry,
    EntryComponent,
    IconEntry,
    ImageEntry,
    KeyValueEntry,
    RepeatableEntry,
    TextEntry,
} from '@halogenhq/core';
import { computed } from 'vue';
import ColorEntryView from '@/components/entries/color-entry.vue';
import IconEntryView from '@/components/entries/icon-entry.vue';
import ImageEntryView from '@/components/entries/image-entry.vue';
import KeyValueEntryView from '@/components/entries/key-value-entry.vue';
import type { RenderSchema } from '@/components/entries/render-schema';
import CodeEntryView from '@/components/entries/code-entry.vue';
import RepeatableEntryView from '@/components/entries/repeatable-entry.vue';
import TextEntryView from '@/components/entries/text-entry.vue';

// shortcut: a custom entry's host component comes with the pages that host it.
const { component, value, renderSchema, nested } = defineProps<{
    component: EntryComponent;
    value: unknown;
    // Only an infolist renders a repeatable entry's children.
    renderSchema?: RenderSchema;
    // Whether the entry sits inside a card, where a repeatable entry's items are rows rather than cards of their own.
    nested?: boolean;
}>();

const textComponent = computed(() => (component.component === 'TextEntry' ? (component as TextEntry) : undefined));
const iconComponent = computed(() => (component.component === 'IconEntry' ? (component as IconEntry) : undefined));
const imageComponent = computed(() => (component.component === 'ImageEntry' ? (component as ImageEntry) : undefined));
const codeComponent = computed(() => (component.component === 'CodeEntry' ? (component as CodeEntry) : undefined));
const repeatableComponent = computed(() =>
    component.component === 'RepeatableEntry' ? (component as RepeatableEntry) : undefined,
);
const colorComponent = computed(() => (component.component === 'ColorEntry' ? (component as ColorEntry) : undefined));
const keyValueComponent = computed(() =>
    component.component === 'KeyValueEntry' ? (component as KeyValueEntry) : undefined,
);
</script>

<template>
    <IconEntryView v-if="iconComponent" :component="iconComponent" :value />
    <ImageEntryView v-else-if="imageComponent" :component="imageComponent" :value />
    <CodeEntryView v-else-if="codeComponent" :component="codeComponent" :value />
    <ColorEntryView v-else-if="colorComponent" :component="colorComponent" :value />
    <KeyValueEntryView v-else-if="keyValueComponent" :component="keyValueComponent" :value />
    <RepeatableEntryView
        v-else-if="repeatableComponent"
        :component="repeatableComponent"
        :value
        :render-schema="renderSchema!"
        :nested
    />
    <TextEntryView v-else-if="textComponent" :component="textComponent" :value />
</template>
