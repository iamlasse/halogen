<script setup lang="ts">
import {
    recordUrl,
    type ActionItem,
    type RecordActionState,
    type Resource,
    type ResourceRecord,
} from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { type VNode } from 'vue';
import HeaderActionBar from '@/components/actions/header-action-bar.vue';
import { recordActionRun } from '@/components/actions/record-actions';
import type { PrimaryChoice } from '@/components/actions/header-actions';
import { useActionRunner, type ActionRunner } from '@/lib/use-action-runner';
import { useActionKeyBindings } from '@/lib/use-key-bindings';
import { usePanel } from '@/lib/panel-context';
import { useTranslator } from '@/lib/i18n';

const {
    resource,
    record,
    // Such as the edit page's Delete.
    actions: items,
    // By the action's name.
    states: given,
    choice,
    controls,
} = defineProps<{
    resource: Resource;
    record: ResourceRecord;
    actions: ActionItem[];
    states: Record<string, RecordActionState>;
    choice: PrimaryChoice;
    controls?: () => VNode;
}>();

const t = useTranslator();
const panel = usePanel();
const base = `${panel.value.path}/${resource.slug}`;
const runner: ActionRunner = useActionRunner({
    slug: resource.slug,
    resourceUrl: base,
    deepLinks: items,
});
const shown = recordActionRun(
    {
        items,
        states: given,
        resource,
        record,
        recordUrl: recordUrl(base, resource, record),
        resourceUrl: base,
        runner,
    },
    t,
);
useActionKeyBindings(
    () => actionsOf(items),
    () => shown,
);
</script>

<template>
    <!-- The runner's action modal is the disclosed trim; the record's modal chunk carries what lands. -->
    <HeaderActionBar
        :items="items"
        :states="shown.states"
        :running="shown.running"
        :run="shown.run"
        :choice="choice"
        :controls="controls"
    />
</template>
