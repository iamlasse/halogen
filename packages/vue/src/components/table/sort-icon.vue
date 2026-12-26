<script setup lang="ts">
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from '@lucide/vue';

// The direction a column sorts in, by the pointer or not.
const { direction } = defineProps<{ direction: false | 'asc' | 'desc' }>();
</script>

<template>
    <ArrowUpIcon v-if="direction === 'asc'" />
    <ArrowDownIcon v-else-if="direction === 'desc'" />
    <!-- A column that sorts shows its arrows as the pointer or the focus reaches it, and always on a touch screen. -->
    <ArrowUpDownIcon
        v-else
        class="text-muted-foreground opacity-0 group-hover/button:opacity-100 group-focus-visible/button:opacity-100 pointer-coarse:opacity-100"
    />
</template>
