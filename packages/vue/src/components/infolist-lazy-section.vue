<script setup lang="ts">
import { WhenVisible } from '@inertiajs/vue3';
import { computed } from 'vue';
import EntriesSkeleton from '@/components/infolist-entries-skeleton.vue';
import type { Context } from '@/components/infolist-renderer';
import { useIsWriting } from '@/lib/writes';

// A lazy section asks for its entries' states as the prop `lazyEntries.<key>` once it scrolls into view. The page
// that a write in flight lands on would replace the entries' states that load before it, so they load after.
const { section, heading, context } = defineProps<{
    section: string;
    heading: string;
    context: Context;
}>();

const writing = useIsWriting();
const loaded = computed(() => context.lazyEntries[section]);
</script>

<template>
    <slot
        v-if="loaded"
        :loaded="{
            ...context,
            values: { ...context.values, ...loaded.values },
            urls: { ...context.urls, ...loaded.urls },
        }"
    />
    <EntriesSkeleton v-else-if="writing" :label="heading" />
    <WhenVisible v-else :data="`lazyEntries.${section}`">
        <template #fallback><EntriesSkeleton :label="heading" /></template>
        <EntriesSkeleton :label="heading" />
    </WhenVisible>
</template>
