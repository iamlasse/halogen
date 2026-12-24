<script setup lang="ts">
import type { CodeEntry } from '@halogenhq/core';
import { computed } from 'vue';

// shortcut: the code shows as plain text until the CodeMirror dependency is the vue package's too — react's entry
// runs a read-only EditorView in it, whose highlighting (`@/lib/code-highlight`) comes with that approval, and the
// block below becomes its host.
const { component, value } = defineProps<{ component: CodeEntry; value: unknown }>();

const code = computed(() =>
    value === null || value === undefined ? '' : typeof value === 'string' ? value : JSON.stringify(value, null, 2),
);
</script>

<template>
    <p v-if="!code" class="text-sm text-muted-foreground">{{ component.placeholder ?? '—' }}</p>
    <pre
        v-else
        class="min-w-0 overflow-x-auto rounded-lg border bg-muted/40 p-2 font-mono text-sm whitespace-pre"
        :aria-label="component.label"
        >{{ code }}</pre>
</template>
