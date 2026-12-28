<script setup lang="ts">
import type { Column } from '@halogenhq/core';
import { computed, ref } from 'vue';
import { cn } from '@/lib/cn';

// The card's image keeps its box whether its record has one, it loads or it fails, so that the lines of every card
// start at one place, with no broken image's glyph.
const { column, value } = defineProps<{
    column: Extract<Column, { component: 'ImageColumn' }>;
    value: unknown;
}>();

const failed = ref<string | null>(null);
const url = computed(() => {
    const first = (Array.isArray(value) ? value : [value]).find(
        (each): each is string => typeof each === 'string' && each !== '',
    );
    return first ?? column.defaultUrl ?? null;
});
const height = computed(() => column.size ?? 40);
</script>

<template>
    <span
        :data-column="column.name"
        :class="cn('flex shrink-0 overflow-hidden bg-muted', column.circular ? 'rounded-full' : 'rounded-md')"
        :style="{ width: `${column.imageWidth ?? height}px`, height: `${height}px` }"
    >
        <img
            v-if="url && url !== failed"
            :src="url"
            :alt="column.decorative ? '' : (column.alt ?? '')"
            loading="lazy"
            class="size-full object-cover"
            @error="failed = url ?? null"
        />
    </span>
</template>
