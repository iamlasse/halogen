<script setup lang="ts">
import { listUrl, type Action, type ActionItem, type RecordActionState, type Resource } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { computed, type VNode } from 'vue';
import HeaderActionBar from '@/components/actions/header-action-bar.vue';
import { linkedOnNone, type PrimaryChoice } from '@/components/actions/header-actions';
import { useResourceActions } from '@/components/actions/use-resource-actions';
import { useActionLink } from '@/lib/use-action-link';
import { useActionRunner, type ActionRunner } from '@/lib/use-action-runner';
import { useActionKeyBindings } from '@/lib/use-key-bindings';
import { usePanel } from '@/lib/panel-context';
import { toast } from '@/lib/toast';
import { lazyExport } from '@/lib/lazy';
import { chunks } from '@/components/actions/action-chunks';

const ImportDialog = lazyExport(chunks.import, 'default');
const ExportDialog = lazyExport(chunks.export, 'default');

const {
    resource,
    // They run on no record.
    actions: items,
    // The page doesn't show an action without a state.
    states,
    primary,
    choice = 'auto',
    deepLinks,
    class: className,
} = defineProps<{
    resource: Resource;
    actions: ActionItem[];
    states: Record<string, RecordActionState>;
    // Such as the list's New button.
    primary?: () => VNode;
    // Without `primary`.
    choice?: PrimaryChoice;
    // Whether the page's address may name one of the actions.
    deepLinks?: boolean;
    class?: string;
}>();

const panel = usePanel();
const runner: ActionRunner = useActionRunner({
    slug: resource.slug,
    resourceUrl: `${panel.value.path}/${resource.slug}`,
});
const resourceActions = useResourceActions(resource, runner);
const { importing, exporting } = resourceActions;
const flat = actionsOf(items);
const running = flat.find(resourceActions.isRunning)?.name;
const run = (action: Action, trigger: HTMLElement | null) => {
    const denial = states[action.name]?.authorizationNotification;
    if (denial) return void toast({ status: 'danger', title: denial });
    resourceActions.run(action, trigger);
};
useActionKeyBindings(
    () => flat,
    () => ({ states, run, running }),
);
useActionLink((link) => {
    const action = deepLinks && linkedOnNone(link, flat, states);
    if (action) run(action, null);
    return Boolean(action);
});

const exportUrl = `${listUrl(panel.value.path, resource)}/exports`;
const showImport = computed(() => !!resource.table.importer && importing.value !== undefined);
const showExport = computed(() => !!resource.table.exporter && !!exporting.value);
</script>

<template>
    <HeaderActionBar
        :items="items"
        :states="states"
        :running="running"
        :run="run"
        :choice="primary ? 'none' : choice"
        :primary="primary"
        :class="className"
    />
    <!-- The runner's action modal is the disclosed trim; the import's and the export's dialogs are whole. -->
    <Suspense v-if="showImport">
        <ImportDialog
            :importer="resource.table.importer!"
            :url="`${panel.path}/${resource.slug}/imports`"
            :resource-url="`${panel.path}/${resource.slug}`"
            :slug="resource.slug"
            :label="resource.pluralModelLabel"
            :open="importing ?? false"
            @update:open="(next: boolean) => !next && (importing = false)"
        />
    </Suspense>
    <Suspense v-if="showExport">
        <ExportDialog
            :exporter="resource.table.exporter!"
            :url="exportUrl"
            :resource-url="`${panel.path}/${resource.slug}`"
            :label="resource.pluralModelLabel"
            :keys="exporting!.keys"
            :except="exporting!.except"
            :count="exporting!.count"
            open
            @update:open="(next: boolean) => !next && (exporting = null)"
        />
    </Suspense>
</template>
