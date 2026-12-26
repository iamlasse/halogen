<script setup lang="ts">
import { isPanelUrl } from '@halogenhq/core';
import { Link } from '@inertiajs/vue3';
import { useRows } from '@/components/table/data-table-cells';

// A cell's value that leads to a URL of its own. A panel link is an Inertia link; any other is a plain one.
const { url, newTab } = defineProps<{ url: string; newTab: boolean }>();

const { panelPath } = useRows();
const className =
    'relative hit-area rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
</script>

<template>
    <a v-if="newTab" :href="url" target="_blank" rel="noopener noreferrer" :class="className">
        <slot />
    </a>
    <Link v-else-if="isPanelUrl(url, panelPath)" :href="url" :class="className">
        <slot />
    </Link>
    <a v-else :href="url" :class="className">
        <slot />
    </a>
</template>
