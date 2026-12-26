<script setup lang="ts">
import type { QueuedRun } from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { announce } from '@ui-sdk/core';
import { computed, ref, watch } from 'vue';
import ProgressBar from '@/components/patterns/progress-bar.vue';
import Button from '@/components/ui/button.vue';
import { useTranslator } from '@/lib/i18n';
import { toastErrors } from '@/lib/writes';

// A row: the run's title, its bar and its state, and the cancel or retry control the run's state names.
const { run } = defineProps<{ run: QueuedRun }>();

const t = useTranslator();
const going = computed(() => !run.isFinished && !run.isCancelled);
const retryUrl = computed(() => run.retryUrl);
// Only an import that failed can be tried again.
const state = computed(() =>
    run.isCancelled
        ? t(retryUrl.value ? 'imports.failed.state' : 'actions.queued.stopped')
        : run.isFinished
          ? t('actions.queued.done')
          : t('actions.queued.progress', { progress: run.progress }),
);
// An action on no record, such as a page's, runs on none.
const title = computed(() =>
    run.records > 0 ? t('actions.queued.records', { label: run.label, count: run.records }) : run.label,
);

// A run that ends or stops while the page shows it says so; one that had ended before says nothing.
const went = ref(going.value);
watch(going, (isGoing) => {
    if (went.value && !isGoing) {
        announce(`${title.value}: ${state.value}`);
        router.reload({ except: ['queuedRuns'] });
    }
    went.value = isGoing;
});
</script>

<template>
    <li class="flex items-center gap-3 text-sm">
        <span class="min-w-0 flex-1 truncate font-medium">{{ title }}</span>
        <ProgressBar :value="run.progress" :label="title" :value-text="state" class="w-32 shrink-0" />
        <span aria-hidden="true" class="w-24 shrink-0 text-muted-foreground tabular-nums">{{ state }}</span>
        <Button
            v-if="going"
            variant="ghost"
            size="sm"
            :aria-label="t('actions.queued.cancel', { label: run.label })"
            @click="router.delete(run.cancelUrl, { preserveScroll: true, preserveState: true, only: ['queuedRuns'] })"
        >
            {{ t('actions.cancel') }}
        </Button>
        <Button
            v-if="retryUrl"
            variant="ghost"
            size="sm"
            :aria-label="t('actions.queued.retry', { label: run.label })"
            @click="router.post(retryUrl, {}, { preserveScroll: true, onError: toastErrors })"
        >
            {{ t('imports.failed.retry') }}
        </Button>
    </li>
</template>
