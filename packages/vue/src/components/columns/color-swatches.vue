<script setup lang="ts">
import { cn } from '@/lib/cn';

// The swatches of a color column or entry, each named by its text, so that everyone who can't tell the colors apart
// reads them.
const { colors, wrap } = defineProps<{ colors: string[]; wrap?: boolean }>();
</script>

<template>
    <span :class="cn('inline-flex items-center gap-x-2 gap-y-1', wrap && 'flex-wrap')">
        <span v-for="(color, index) in colors" :key="index" class="inline-flex items-baseline gap-1.5">
            <!-- The text sets the baseline, which an empty swatch would set at its bottom edge. Set through the
                 element's style, which a strict CSP allows, and ignored when not a color. -->
            <span
                aria-hidden="true"
                class="size-4 shrink-0 self-center rounded-sm border"
                :style="{ backgroundColor: color }"
            />
            <span class="font-mono text-xs">{{ color }}</span>
        </span>
    </span>
</template>
