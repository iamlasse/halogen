<script setup lang="ts">
import { toastTranslator } from '@halogenhq/core';
import { HttpNetworkError, type PendingVisit } from '@inertiajs/core';
import { router } from '@inertiajs/vue3';
import { WifiOffIcon } from '@lucide/vue';
import { onMounted, onUnmounted, ref } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { preloadToasts, toast } from '@/lib/toast';

// Whether the browser is online, read live.
const online = ref(true);
const read = () => (online.value = navigator.onLine);

// As the visit's request names it, without the hash.
function requestUrl(url: URL | string): string {
    const parsed = new URL(url, window.location.href);
    parsed.hash = '';
    return parsed.href;
}

const t = useTranslator();
let stops: (() => void)[] = [];

onMounted(() => {
    read();
    window.addEventListener('online', read);
    window.addEventListener('offline', read);
    preloadToasts();
    // The visits in flight by their request's URL, which a network error names.
    const visits = new Map<string, PendingVisit>();
    stops = [
        router.on('start', ({ detail: { visit } }) => {
            if (!visit.prefetch) visits.set(requestUrl(visit.url), visit);
        }),
        router.on('finish', ({ detail: { visit } }) => {
            if (visits.get(requestUrl(visit.url)) === visit) visits.delete(requestUrl(visit.url));
        }),
        router.on('networkError', ({ detail: { error } }) => {
            const visit = error instanceof HttpNetworkError && error.url ? visits.get(error.url) : undefined;
            if (!visit) return;
            if (visit.async) return false;
            const t = toastTranslator();
            if (visit.method !== 'get') {
                void toast({ status: 'danger', title: t('network.write_failed') });
                return false;
            }
            void toast({
                status: 'danger',
                title: t('network.visit_failed'),
                duration: 'persistent',
                button: {
                    label: t('network.retry'),
                    onClick: () =>
                        router.visit(visit.url, {
                            only: visit.only,
                            except: visit.except,
                            preserveState: visit.preserveState,
                            preserveScroll: visit.preserveScroll,
                            replace: visit.replace,
                        }),
                },
            });
            return false;
        }),
    ];
});

onUnmounted(() => {
    window.removeEventListener('online', read);
    window.removeEventListener('offline', read);
    stops.forEach((stop) => stop());
});
</script>

<template>
    <!-- Under the sticky top bar, by its height's token, so that it stays in view as the page scrolls. -->
    <div data-network-status="" role="status" class="sticky top-topbar z-sticky">
        <p
            v-if="!online"
            class="flex items-center gap-2 border-b border-warning/40 bg-warning-subtle px-page py-2 text-sm text-warning-text"
        >
            <WifiOffIcon aria-hidden="true" class="size-4 shrink-0" />
            {{ t('network.offline') }}
        </p>
    </div>
</template>
