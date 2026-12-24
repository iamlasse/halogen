<script setup lang="ts">
import { Suspense as SuspenseBoundary } from 'vue';
import Loading from '@/components/loading.vue';

// Every boundary of the renderer is this one, whose fallback counts as loading, so that the page knows when everything
// it draws has loaded (`whenLoaded`).
</script>

<template>
    <SuspenseBoundary>
        <slot />
        <template #fallback>
            <slot name="fallback" />
            <Loading />
        </template>
    </SuspenseBoundary>
</template>
