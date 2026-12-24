<script setup lang="ts">
import { useIsHydrated } from '@/lib/use-hydrated';
import Loading from '@/components/loading.vue';
import Suspense from '@/components/suspense.vue';

// For what only a browser draws, such as an editor: the server's page holds the fallback in its place, and loads none
// of its code.
const hydrated = useIsHydrated();
</script>

<template>
    <Suspense v-if="hydrated">
        <slot />
        <template #fallback><slot name="fallback" /></template>
    </Suspense>
    <template v-else>
        <slot name="fallback" />
        <Loading />
    </template>
</template>
