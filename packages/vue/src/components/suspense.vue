<script setup lang="ts">
import { Fragment, h, Suspense as SuspenseBoundary, type Slot } from 'vue';
import Loading from '@/components/loading.vue';

// Every boundary of the renderer is this one, whose fallback counts as loading, so that the page knows when everything
// it draws has loaded (`whenLoaded`).

// The boundary takes a single root from each of its slots: given two, it draws a comment in their place and warns. So
// what the consumer shows while its content loads and the marker that counts as loading are one fragment.
const Fallback = (_props: object, { slots }: { slots: { default?: Slot } }) =>
    h(Fragment, null, [...(slots.default?.() ?? []), h(Loading)]);
</script>

<template>
    <SuspenseBoundary>
        <slot />
        <template #fallback>
            <Fallback>
                <slot name="fallback" />
            </Fallback>
        </template>
    </SuspenseBoundary>
</template>
