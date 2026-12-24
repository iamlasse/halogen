<script setup lang="ts">
import { rememberedUrl, subscribeToRememberedQueries } from '@halogenhq/core';
import { Link } from '@inertiajs/vue3';
import { computed } from 'vue';
import { useAuth, usePanel } from '@/lib/panel-context';
import { useSnapshot } from '@/lib/use-snapshot';

// A link to a page of the panel, which opens a list or a dashboard on the query that the user left it with, so that
// the click and the prefetch on hover ask for the right page at once.
const { href } = defineProps<{ href: string }>();

const auth = useAuth();
const panel = usePanel();
const source = {
    subscribe: subscribeToRememberedQueries,
    getSnapshot: () => rememberedUrl({ auth: auth.value, panel: panel.value }, href),
};
const url = useSnapshot(source, (read) => read);
</script>

<template>
    <Link :href="url">
        <slot />
    </Link>
</template>
