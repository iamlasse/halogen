<script setup lang="ts">
import { isWriting, RECORDS_CHANGED, type RecordsChanged } from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { RefreshCwIcon } from '@lucide/vue';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// The least time between two reloads that changes make, as the server throttles the live props that Inertia reloads.
const THROTTLE = 2000;

// Unless the table refreshes on its own, a change's reload waits for the user, so the rows don't move under them, and
// the list reloads the page's other props that the change feeds itself, such as the navigation's badges.
const { resource, auto, only, reset } = defineProps<{
    resource: string;
    // A change reloads the list, rather than waiting for the user.
    auto: boolean;
    only: string[];
    // The props of `only` that the refresh replaces rather than joins.
    reset?: string[];
}>();

const t = useTranslator();
const changed = ref(new Set<string>());

watch(
    () => [auto, resource, only, reset] as const,
    ([auto, resource, only, reset], _, onCleanup) => {
        if (auto && !reset) return;
        let last = 0;
        let arrivals = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const others = new Set<string>();
        const off = router.on('live', ({ detail }) => {
            if (!detail.props.some((prop) => only.includes(prop))) return;
            const change = detail.payload as Partial<RecordsChanged>;
            const isWrite = detail.event === RECORDS_CHANGED;
            if (isWrite && change.resource !== resource) return;
            for (const prop of detail.props) if (!only.includes(prop)) others.add(prop);
            if (!auto) {
                // A host's event names no record, so each one counts.
                const keys = isWrite ? (change.keys ?? []).map(String) : [`${detail.event}#${++arrivals}`];
                changed.value = new Set([...changed.value, ...keys]);
                if (others.size === 0) return false;
            }
            timer ??= setTimeout(
                () => {
                    timer = undefined;
                    // A write in flight brings the page's other props itself.
                    const props = [...(auto ? only : []), ...(isWriting() ? [] : others)];
                    others.clear();
                    if (props.length === 0) return;
                    last = Date.now();
                    router.reload({ only: props, ...(auto && { reset }), preserveErrors: true });
                },
                Math.max(0, last + THROTTLE - Date.now()),
            );
            return false;
        });
        onCleanup(() => {
            off();
            clearTimeout(timer);
        });
    },
    { immediate: true },
);

let offFinish: (() => void) | undefined;
onMounted(() => {
    offFinish = router.on('finish', ({ detail: { visit } }) => {
        if (visit.completed && (visit.only.length === 0 || visit.only.includes('records'))) changed.value = new Set();
    });
});
onBeforeUnmount(() => offFinish?.());
</script>

<template>
    <Button
        v-if="changed.size > 0"
        variant="outline"
        :class="cn('h-control', controlSurface)"
        @click="router.reload({ only, reset })"
    >
        <RefreshCwIcon aria-hidden="true" />
        {{ t('table.live.updated', { count: changed.size }) }} · {{ t('table.live.refresh') }}
    </Button>
</template>
