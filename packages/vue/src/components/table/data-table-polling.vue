<script setup lang="ts">
import { readJson, removeStorage, writeJson } from '@halogenhq/core';
import { PauseIcon, PlayIcon } from '@lucide/vue';
import { computed } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { useBrowserState } from '@/lib/use-hydrated';
import { usePolling } from '@/lib/use-polling';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// A list that polls reloads its records alone, every `interval`, which leaves its query, and with it the selection, as
// it is. The viewer pauses it where the table offers the toggle, and the browser keeps that.
const { interval, only, reset, toggle, storageKey, held } = defineProps<{
    // In milliseconds.
    interval: number;
    only: string[];
    // The props of `only` that a reload replaces rather than joins.
    reset?: string[];
    // The browser keeps the viewer's pause under `storageKey` (D22).
    toggle: boolean;
    storageKey: string;
    // As a list that scrolls infinitely holds it back past its first page.
    held: boolean;
}>();

const t = useTranslator();
const paused = useBrowserState(
    () => false,
    () => toggle && readJson(storageKey, 'text') === 'paused',
);
usePolling(
    interval,
    () => ({ only, reset }),
    computed(() => !paused.value && !held),
);

const flip = () => {
    const was = paused.value;
    paused.value = !was;
    if (was) removeStorage(storageKey);
    else writeJson(storageKey, 'paused', 'text');
};
const label = computed(() => t(paused.value ? 'table.polling.resume' : 'table.polling.pause'));
</script>

<template>
    <Tooltip v-if="toggle">
        <TooltipTrigger>
            <template #render="{ props }">
                <Button
                    v-bind="props"
                    variant="outline"
                    icon-only
                    :class="cn('size-control', controlSurface)"
                    :aria-label="label"
                    @click="flip"
                >
                    <PlayIcon v-if="paused" aria-hidden="true" />
                    <PauseIcon v-else aria-hidden="true" />
                </Button>
            </template>
        </TooltipTrigger>
        <TooltipContent>{{ label }}</TooltipContent>
    </Tooltip>
</template>
