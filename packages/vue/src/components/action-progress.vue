<script setup lang="ts">
import type { QueuedRun } from '@halogenhq/core';
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import ActionProgressRun from '@/components/action-progress-run.vue';
import { usePolling } from '@/lib/use-polling';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';

// How often the runs reload in a panel that doesn't broadcast, in milliseconds.
const POLLING_INTERVAL = 3000;

const PROP = 'queuedRuns';

// The runs stay until a run's notification sums them up. In a panel that broadcasts, the prop is live and each
// chunk's job refreshes it; otherwise the runs reload alone while one of them goes on. The page reloads what it
// shows once a run ends, all but the runs, which keep the one that ended until the next visit.
const t = useTranslator();
const panel = usePanel();
const page = usePage();
const runs = computed(() => (page.props.queuedRuns as QueuedRun[] | undefined) ?? []);
const going = computed(() => runs.value.some((run) => !run.isFinished && !run.isCancelled));
usePolling(
    POLLING_INTERVAL,
    () => ({ only: [PROP] }),
    () => going.value && !panel.value.broadcasting,
);
</script>

<template>
    <ul
        v-if="runs.length > 0"
        data-action-progress=""
        :aria-label="t('actions.queued.running')"
        class="flex flex-col gap-2 border-b bg-muted/40 px-page py-2"
    >
        <ActionProgressRun v-for="run in runs" :key="run.id" :run />
    </ul>
</template>
