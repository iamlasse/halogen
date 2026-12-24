<script setup lang="ts">
import { PartLoadError } from '@halogenhq/core/part-load-error';
import ErrorBoundary from '@/components/error-boundary.vue';
import FailedNotice from '@/components/failed-notice.vue';
import { useTranslator } from '@/lib/i18n';

// A part whose code didn't load. Any other error goes on to the page's boundary. A toast's place is outside the
// panel's messages, where the notice says nothing.
const t = useTranslator();
</script>

<template>
    <ErrorBoundary :passes="(error) => !(error instanceof PartLoadError)">
        <slot />
        <template #fallback="{ retry }">
            <slot name="failed" :retry="retry">
                <FailedNotice v-if="t" @retry="retry">
                    {{ t('errors.descriptions.part_failed') }}
                </FailedNotice>
            </slot>
        </template>
    </ErrorBoundary>
</template>
