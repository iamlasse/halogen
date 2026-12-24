<script setup lang="ts">
import { recordUrl, type ActionView, type EntryAction, type RecordView as View } from '@halogenhq/core';
import { computed, h, type VNode } from 'vue';
import { useActionRunner } from '@/lib/use-action-runner';
import InfolistRenderer from '@/components/infolist-renderer.vue';
import RecordActions from '@/components/actions/record-actions.vue';
import { usePanel } from '@/lib/panel-context';

// The record's page holds every entry in a card, and a modal holds them itself.
const {
    resource,
    record,
    entryUrls,
    lazyEntries = {},
    fillsPage = true,
} = defineProps<{
    resource: View['resource'];
    record: View['record'];
    // By the entry's name.
    entryUrls: View['entryUrls'];
    // The states of the entries of the infolist's lazy sections, by section key.
    lazyEntries?: View['lazyEntries'];
    // A page's infolist shows its entries in cards: its sections are cards, and the entries between them sit in a
    // card of their own. Without it, a modal holds them itself.
    fillsPage?: boolean;
}>();

const panel = usePanel();
const base = computed(() => `${panel.value.path}/${resource.slug}`);
const runner = useActionRunner({ slug: resource.slug, resourceUrl: base.value, uploads: { resource: resource.slug } });
// The shape the triggers take, whose `running` reads as the value it holds as the page draws.
const runnerShaped = computed(() => ({ run: runner.run, running: runner.running.value }));

// The entries' suffix actions and the sections' header actions run on the record as its page's header actions do.
const recordAction =
    (view?: ActionView, inline?: boolean) =>
    ({ action, state }: EntryAction): VNode | null => {
        if (!state) return null;
        return h(RecordActions, {
            // The page's header already binds the action's keys, which a second binding would take from it.
            items: [{ ...action, keyBindings: undefined }],
            states: { [action.name]: state },
            resource,
            record,
            recordUrl: recordUrl(base.value, resource, record),
            resourceUrl: base.value,
            runner: runnerShaped.value,
            view: view ?? (action.icon ? 'iconButton' : 'link'),
            inline,
        });
    };
</script>

<template>
    <!-- shortcut: a resource without an infolist shows its form read-only, which the form's slice draws — the
         infolist is the View page's shape here. -->
    <template v-if="resource.infolist">
        <!-- shortcut: the locale switcher of an infolist with translatable entries comes with the locales' slice. -->
        <InfolistRenderer
            :infolist="resource.infolist"
            :record
            :entry-urls="entryUrls"
            :lazy-entries="lazyEntries"
            :render-suffix-action="recordAction(undefined, true)"
            :render-header-action="recordAction('button')"
            :fills-page="fillsPage"
        />
    </template>
</template>
