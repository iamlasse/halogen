<script setup lang="ts">
import { actionsOf } from '@halogenhq/core/action-run';
import {
    recordUrl,
    type ActionItem,
    type RecordActionState,
    type Resource,
    type ResourceRecord,
} from '@halogenhq/core';
import { computed } from 'vue';
import HeaderActionBar from '@/components/actions/header-action-bar.vue';
import { recordActionRun } from '@/components/actions/record-actions';
import type { PrimaryChoice } from '@/components/actions/header-actions';
import { useActionRunner } from '@/lib/use-action-runner';
import { useActionKeyBindings } from '@/lib/use-key-bindings';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';

// A record page's actions in its header, such as the View page's Edit and Delete. The page's address may name an
// action's modal as a deep link. React renders the modal the runner opens after the bar; the vue runner has no modal
// of its own yet (the action modal is its own slice).
const { resource, record, actions, states, choice } = defineProps<{
    resource: Resource;
    record: ResourceRecord;
    // Such as the edit page's Delete.
    actions: ActionItem[];
    // By the action's name.
    states: Record<string, RecordActionState>;
    choice: PrimaryChoice;
}>();

const panel = usePanel();
const t = useTranslator();
const base = `${panel.value.path}/${resource.slug}`;
const runner = useActionRunner({
    slug: resource.slug,
    resourceUrl: base,
    deepLinks: actions,
    uploads: { resource: resource.slug },
});

const shown = computed(() =>
    recordActionRun(
        {
            items: actions,
            states,
            resource,
            record,
            recordUrl: recordUrl(base, resource, record),
            resourceUrl: base,
            runner,
        },
        t,
    ),
);

useActionKeyBindings(
    () => actionsOf(actions),
    () => shown.value,
);
</script>

<template>
    <HeaderActionBar :items="actions" :states="shown.states" :running="shown.running" :run="shown.run" :choice="choice">
        <template v-if="$slots.controls" #controls><slot name="controls" /></template>
    </HeaderActionBar>
</template>
