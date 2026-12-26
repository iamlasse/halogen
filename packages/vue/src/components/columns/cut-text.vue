<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { onBeforeUnmount, onMounted, onUpdated, ref } from 'vue';
import Tip from '@/components/patterns/tip.vue';
import { cn } from '@/lib/cn';

// Text cut with an ellipsis shows what it cut in a tooltip, since only cut text hides any of itself. Measured after each
// render and as the line resizes.
const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();

const line = ref<HTMLElement | null>(null);
const cut = ref(false);

const measure = () => {
    const element = line.value;
    if (element) cut.value = element.scrollWidth > element.clientWidth;
};

let observer: ResizeObserver | undefined;
onMounted(() => {
    measure();
    // Measured a frame later: the tip and the plain text trade places by what this finds, which resizes the line again.
    observer = new ResizeObserver(() => requestAnimationFrame(measure));
    observer.observe(line.value!);
});
// The tip and the plain text trade places as the line is cut or shown whole, so the line is measured once it has.
onUpdated(measure);
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <span ref="line" :class="cn('block truncate', className)">
        <!-- The tip names the line it stands on, so its text is the line's own. -->
        <Tip v-if="cut" type="label" class="cursor-default">
            <template #text><slot /></template>
            <slot />
        </Tip>
        <slot v-else />
    </span>
</template>
