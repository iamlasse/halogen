<script lang="ts">
import { colorClass, type FieldSlot } from '@halogenhq/core';

// The text a slot draws, and the html the server rendered from Markdown and sanitized, which the panel's hints and
// descriptions share.
export const HTML_TEXT_CLASS =
    '[&_a]:text-primary-text [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono';
</script>

<script setup lang="ts">
import Icon from '@/components/icon.vue';

const { part } = defineProps<{ part: FieldSlot }>();

const textClass = (part: FieldSlot) => {
    if (part.type !== 'text') return 'text-muted-foreground';
    return part.color ? colorClass(part.color, 'text') : 'text-muted-foreground';
};
</script>

<template>
    <span :class="['inline-flex items-center gap-1 text-sm', textClass(part)]">
        <Icon v-if="part.type === 'text' && part.icon" :name="part.icon" aria-hidden="true" class="size-3.5" />
        <!-- The server rendered it from Markdown and sanitized it. -->
        <span v-if="part.type === 'text' && part.html" v-html="part.html" :class="HTML_TEXT_CLASS" />
        <template v-else-if="part.type === 'text'">{{ part.text }}</template>
    </span>
</template>
