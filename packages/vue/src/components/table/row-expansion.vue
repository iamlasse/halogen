<script setup lang="ts">
import type { EntryStates, Infolist } from '@halogenhq/core';
import InfolistRenderer from '@/components/infolist-renderer.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import { useJson } from '@/lib/http';
import { useTranslator } from '@/lib/i18n';

// A row's expansion: the entries its record's `expansion` endpoint answers, drawn as an infolist.
const { id, infolist, url, recordKey, title } = defineProps<{
    id: string;
    infolist: Infolist;
    // The list's resource, under which the record's `expansion` answers the row's entries.
    url: string;
    recordKey: string;
    title: string;
}>();

const t = useTranslator();
// The entries' states load from the record's `expansion` endpoint as the row expands, which leaves the page as it is.
const { data: states, error } = useJson<EntryStates>(() => `${url}/${encodeURIComponent(recordKey)}/expansion`);
</script>

<template>
    <div :id="id" class="px-3 py-4 whitespace-normal">
        <InfolistRenderer v-if="states" :infolist="infolist" :record="states.values" :entry-urls="states.urls" />
        <p v-else-if="error !== undefined" role="alert" class="text-sm text-muted-foreground">
            {{ t('table.expand.failed') }}
        </p>
        <div v-else role="status" :aria-label="t('table.expand.loading', { title })" class="flex flex-col gap-2">
            <Skeleton class="h-4 w-1/4" />
            <Skeleton class="h-4 w-3/4" />
        </div>
    </div>
</template>
