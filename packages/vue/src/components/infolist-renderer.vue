<script setup lang="ts">
import { pageCards } from '@halogenhq/core/page-cards';
import { gridColumns, type PerSize } from '@halogenhq/core/grid';
import { computed } from 'vue';
import type { Infolist, ResourceRecord } from '@halogenhq/core';
import type { Context } from '@/components/infolist-renderer';
import InfolistItems from '@/components/infolist-items.vue';
import SectionBody from '@/components/patterns/section-body.vue';
import GridLayout from '@/components/fields/grid.vue';

// An infolist draws a record's entries, alone on a page's grid or among the page's cards.
const {
    infolist,
    record,
    entryUrls,
    lazyEntries = {},
    renderSuffixAction,
    renderHeaderAction,
    fillsPage = false,
} = defineProps<{
    infolist: Infolist;
    record: ResourceRecord;
    // By the entry's name.
    entryUrls: Record<string, string>;
    // The states of each lazy section that has loaded, by the section's key.
    lazyEntries?: Context['lazyEntries'];
    // Only a record's View page runs an entry's suffix action or a section's record action.
    renderSuffixAction?: Context['renderSuffixAction'];
    renderHeaderAction?: Context['renderHeaderAction'];
    // A page's infolist shows its entries in cards: its sections are cards, and the entries between them sit in a
    // card of their own.
    fillsPage?: boolean;
}>();

const columns = computed(() => gridColumns(infolist.columns));
const context = computed((): Context => ({
    values: record,
    urls: entryUrls,
    lazyEntries,
    columns: columns.value,
    renderSuffixAction,
    renderHeaderAction,
}));

// The page's cards (core's `pageCards`): each run of entries between the sections sits in a card of its own. An
// unframed card's entries sit in the card that the page draws, so the section inside draws flat.
const cards = computed(() => (fillsPage ? pageCards(infolist.components, 'view') : undefined));
const cardContext = computed((): Context => ({ ...context.value, nested: true }));
</script>

<template>
    <GridLayout :columns="columns">
        <template v-if="!fillsPage">
            <InfolistItems :components="infolist.components" :columns="columns" fallback="full" :context="context" />
        </template>
        <template v-else>
            <template v-for="(card, index) in cards" :key="index">
                <InfolistItems
                    v-if="card.framed"
                    :components="card.components"
                    :columns="columns"
                    fallback="full"
                    :context="context"
                />
                <div v-else class="col-span-full min-w-0">
                    <div data-halogen-card="" class="section-card">
                        <SectionBody>
                            <GridLayout :columns="columns">
                                <InfolistItems
                                    :components="card.components"
                                    :columns="columns"
                                    fallback="full"
                                    :context="cardContext"
                                />
                            </GridLayout>
                        </SectionBody>
                    </div>
                </div>
            </template>
        </template>
    </GridLayout>
</template>
