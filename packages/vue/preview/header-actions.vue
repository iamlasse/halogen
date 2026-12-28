<script lang="ts">
import type { Resource } from '@halogenhq/core';

// The resource-headers shape, held whole so the probe reads no corpus: the fork's own has no actions scenes.
const scene = {
    actions: [
        {
            name: 'mark-as-shipped',
            label: 'Mark as shipped',
            requiresConfirmation: false,
            icon: 'truck',
            optimistic: { status: 'shipped' },
        },
        {
            name: 'delete',
            label: 'Delete',
            requiresConfirmation: true,
            icon: 'trash',
            color: 'danger',
            modalWidth: 'md',
        },
    ],
    resource: {
        slug: 'orders',
        modelLabel: 'order',
        pluralModelLabel: 'orders',
        navigationLabel: 'Orders',
        recordRouteKeyName: 'number',
        recordTitleAttribute: 'number',
        form: { columns: { default: 1, md: 2 }, components: [] },
        table: {
            columns: [],
            filters: [],
            recordActions: [],
            toolbarActions: [],
            headerActions: [],
        },
    },
} as unknown as { actions: unknown[]; resource: Resource };
</script>

<script setup lang="ts">
import type { ActionItem, RecordActionState } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { provide } from 'vue';
import PageHeaderActions from '@/components/actions/page-header-actions.vue';
import ResourceHeaderActions from '@/components/actions/resource-header-actions.vue';
import { foldsActionsKey } from '@/components/patterns/page-header';

// The probe's bars sit in a page header's place, so the fold reads them below sm.
provide(foldsActionsKey(), true);

// The built-in actions the dialogs open from, with the shapes their dialogs read.
const importer = {
    maxRows: 5000,
    columns: [
        { name: 'number', label: 'Number', requiredMapping: true, example: '1001' },
        { name: 'shipping_country', label: 'Shipping country', requiredMapping: false, example: 'US' },
    ],
};
const exporter = {
    formats: ['csv', 'xlsx'],
    columns: [
        { name: 'number', label: 'Number', selected: true },
        { name: 'shipping_country', label: 'Shipping country', selected: false },
    ],
};
const resource = {
    ...scene.resource,
    table: { ...scene.resource.table, importer, exporter },
} as Resource;

// Every ability and every action is allowed.
const allowed = (items: ActionItem[]) => Object.fromEntries(actionsOf(items).map((action) => [action.name, {}]));

// The resource's bar carries the built-ins the dialogs open from, beside the corpus's own actions.
const resourceActions = [
    ...(scene.actions as ActionItem[]),
    { name: 'export', label: 'Export' },
    { name: 'import', label: 'Import' },
] as ActionItem[];
// The page's own: one plain action.
const pageActions = [{ name: 'publish', label: 'Publish', icon: 'send' }] as ActionItem[];
const states: Record<string, RecordActionState> = {
    ...allowed(resourceActions),
    ...allowed(pageActions),
};
</script>

<template>
    <div class="flex flex-col gap-6">
        <div data-halogen-header-actions="" class="rounded-lg border p-3" :style="{ minWidth: 0 }">
            <p class="mb-2 text-sm text-muted-foreground">The resource's actions, with the dialogs' built-ins</p>
            <ResourceHeaderActions :resource="resource" :actions="resourceActions" :states="states" deep-links />
        </div>
        <div data-halogen-page-header-actions="" class="rounded-lg border p-3" :style="{ minWidth: 0 }">
            <p class="mb-2 text-sm text-muted-foreground">A page's own actions</p>
            <PageHeaderActions :actions="pageActions" :states="states" />
        </div>
    </div>
</template>
