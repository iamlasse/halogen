<script setup lang="ts">
import { isWriting, yieldToWrites } from '@halogenhq/core';
import { router, usePage } from '@inertiajs/vue3';
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useIsWriting } from '@/lib/writes';

// Shows the default slot once the page has `prop`, or once its load failed and the page rescued it. Inertia's
// `<WhenVisible>` asks even during a write, whose page replaces what it loads, and asks again for a prop that the
// page rescued for as long as it shows; this asks once, after the write.
const {
    prop,
    eager = false,
    wait = false,
} = defineProps<{
    prop: string;
    eager?: boolean;
    wait?: boolean;
}>();

const page = usePage<{ rescuedProps?: string[] }>();
const writing = useIsWriting();
const holder = useTemplateRef<HTMLDivElement>('holder');
const shown = ref(false);
let fetching = false;

// The server leaves `rescuedProps` out when it rescued none.
const loaded = computed(
    () => (page.props as Record<string, unknown>)[prop] !== undefined || new Set(page.rescuedProps ?? []).has(prop),
);

watch(
    [loaded, () => eager, () => holder.value],
    ([isLoaded, isEager, element]) => {
        if (isLoaded || isEager || !element) return;
        // A busy page can report several changes at once, oldest first, as its layout moves before the observer runs.
        const observer = new IntersectionObserver((entries) => (shown.value = entries.at(-1)!.isIntersecting));
        observer.observe(element);
        return () => observer.disconnect();
    },
    { flush: 'post' },
);

watch(
    [loaded, () => wait, () => eager || shown.value, writing],
    ([isLoaded, isWaiting, visible, isWritingNow]) => {
        if (isLoaded || isWaiting || !visible || isWritingNow || isWriting() || fetching) return;
        fetching = true;
        router.reload(yieldToWrites({ only: [prop], preserveErrors: true, onFinish: () => (fetching = false) }));
    },
    { flush: 'post' },
);
</script>

<template>
    <slot v-if="loaded" />
    <div v-else ref="holder">
        <slot name="fallback" />
    </div>
</template>
