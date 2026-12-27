<script setup lang="ts">
import type { Action, ActionItem, RecordActionState, Resource, ResourceRecord } from '@halogenhq/core';
import Button from '@/components/patterns/button.vue';
import HeaderActions from '@/components/actions/header-actions.vue';
import PageHeaderActions from '@/components/actions/page-header-actions.vue';
import ResourceHeaderActions from '@/components/actions/resource-header-actions.vue';

// A page header's actions, each as react's own test draws it: a record page's, a resource page's with its New button,
// and a page's own. The harness has no server, so a run leaves its trigger spinning: that is the walk's evidence
// that the action was asked for.
const resource = {
    slug: 'orders',
    modelLabel: 'order',
    pluralModelLabel: 'orders',
    recordRouteKeyName: 'id',
    recordTitleAttribute: 'number',
} as unknown as Resource;
const record: ResourceRecord = { id: 1, number: '10265' };

const edit: Action = { name: 'edit', label: 'Edit', requiresConfirmation: false };
const publish: Action = { name: 'publish', label: 'Publish', color: 'success', requiresConfirmation: false };
const archive: Action = { name: 'archive', label: 'Archive', requiresConfirmation: false };
const remove: Action = { name: 'delete', label: 'Delete', color: 'danger', requiresConfirmation: true };
const feature: Action = { name: 'feature', label: 'Feature', requiresConfirmation: false };
const pin: Action = { name: 'pin', label: 'Pin', requiresConfirmation: false };
const sync: Action = { name: 'sync-partner-feed', label: 'Sync partner feed', requiresConfirmation: false };
const duplicate: Action = { name: 'duplicate', label: 'Duplicate', requiresConfirmation: false };

const viewPage: ActionItem[] = [publish, remove, archive, edit];
const viewStates: Record<string, RecordActionState> = {
    edit: { url: '/admin/orders/1/edit' },
    publish: {},
    archive: {},
    delete: {},
};
const foldedPage: ActionItem[] = [archive, { group: [feature] }, { label: 'Tools', group: [pin] }, remove];
const foldedStates: Record<string, RecordActionState> = { archive: {}, feature: {}, pin: {}, delete: {} };
const resourceActions: ActionItem[] = [{ ...sync, color: 'primary' }, archive, publish];
const resourceStates: Record<string, RecordActionState> = {
    'sync-partner-feed': {},
    archive: { disabled: true, tooltip: 'The feed is syncing' },
    publish: { authorizationNotification: 'You may not publish a locked order.' },
};
const pageActions: ActionItem[] = [duplicate, remove];
</script>

<template>
    <div data-halogen-header-actions="" class="flex max-w-5xl flex-col gap-6">
        <section
            data-scene="a record page: Edit filled, the others outlined, Delete in More"
            class="flex flex-col gap-2"
        >
            <p class="text-xs text-muted-foreground">a record page: Edit filled, the others outlined, Delete in More</p>
            <HeaderActions
                :resource="resource"
                :record="record"
                :actions="viewPage"
                :states="viewStates"
                choice="edit"
            />
        </section>
        <section
            data-scene="a folded group joins More before Delete; a labelled group keeps its own"
            class="flex flex-col gap-2"
        >
            <p class="text-xs text-muted-foreground">
                a folded group joins More before Delete; a labelled group keeps its own
            </p>
            <HeaderActions
                :resource="resource"
                :record="record"
                :actions="foldedPage"
                :states="foldedStates"
                choice="none"
            />
        </section>
        <section data-scene="the page's own control sits before the primary action" class="flex flex-col gap-2">
            <p class="text-xs text-muted-foreground">the page's own control sits before the primary action</p>
            <HeaderActions
                :resource="resource"
                :record="record"
                :actions="[archive, edit]"
                :states="viewStates"
                choice="edit"
            >
                <template #controls><Button variant="outline">Discussion</Button></template>
            </HeaderActions>
        </section>
        <section data-scene="a list's header ends with its New button" class="flex flex-col gap-2">
            <p class="text-xs text-muted-foreground">a list's header ends with its New button</p>
            <ResourceHeaderActions :resource="resource" :actions="resourceActions" :states="resourceStates">
                <template #primary><a href="/admin/orders/create" class="text-sm underline">New order</a></template>
            </ResourceHeaderActions>
        </section>
        <section
            data-scene="a resource page with no New button: the first coloured action is filled"
            class="flex flex-col gap-2"
        >
            <p class="text-xs text-muted-foreground">
                a resource page with no New button: the first coloured action is filled
            </p>
            <ResourceHeaderActions
                :resource="resource"
                :actions="[archive, publish, remove]"
                :states="resourceStates"
            />
        </section>
        <section data-scene="a page's own actions run at the page's URL" class="flex flex-col gap-2">
            <p class="text-xs text-muted-foreground">a page's own actions run at the page's URL</p>
            <PageHeaderActions :actions="pageActions" :states="{ duplicate: {}, delete: {} }" />
        </section>
    </div>
</template>
