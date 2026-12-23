<script setup lang="ts">
import { LoaderCircleIcon } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <!-- What waits says so in its own words, so the drawing is silent. It stands still under reduced motion, as every
    `animate-spin` does by the tokens. -->
    <LoaderCircleIcon aria-hidden="true" :class="cn('animate-spin', className)" />
</template>
