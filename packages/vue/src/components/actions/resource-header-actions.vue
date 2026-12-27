<script setup lang="ts">
import { actionsOf } from '@halogenhq/core/action-run';
import type { Action, ActionItem, RecordActionState, Resource } from '@halogenhq/core';
import { computed, useSlots } from 'vue';
import HeaderActionBar from '@/components/actions/header-action-bar.vue';
import { linkedOnNone, type PrimaryChoice, useResourceActions } from '@/components/actions/header-actions';
import { useActionRunner } from '@/lib/use-action-runner';
import { useActionLink } from '@/lib/use-action-link';
import { useActionKeyBindings } from '@/lib/use-key-bindings';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';
import { toast } from '@/lib/toast';

// A resource page's actions that run on no record, such as a list's Sync. An action that the policy denies with
// `authorizationNotification` shows the denial as a toast, and doesn't run.
const {
    resource,
    // They run on no record.
    actions,
    // The page doesn't show an action without a state.
    states,
    choice = 'auto',
    // Whether the page's address may name one of the actions.
    deepLinks = false,
    class: className,
} = defineProps<{
    resource: Resource;
    actions: ActionItem[];
    states: Record<string, RecordActionState>;
    // Without the `primary` slot.
    choice?: PrimaryChoice;
    deepLinks?: boolean;
    class?: string;
}>();

// `primary` is such as the list's New button; `controls` are the page's own, before it.
const slot = useSlots();
const panel = usePanel();
const runner = useActionRunner({
    slug: resource.slug,
    resourceUrl: `${panel.value.path}/${resource.slug}`,
    uploads: { resource: resource.slug },
});
const resourceActions = useResourceActions(resource, runner);

const flat = computed(() => actionsOf(actions));
const running = computed(() => flat.value.find((action) => resourceActions.isRunning(action))?.name);

const run = (action: Action, trigger: HTMLElement | null) => {
    const denial = states[action.name]?.authorizationNotification;
    if (denial) return void toast({ status: 'danger', title: denial });
    resourceActions.run(action, trigger);
};

useActionKeyBindings(
    () => flat.value,
    () => ({ states, run, running: running.value }),
);
useActionLink((link) => {
    const action = deepLinks ? linkedOnNone(link, flat.value, states) : undefined;
    if (action) run(action, null);
    return Boolean(action);
});
</script>

<template>
    <HeaderActionBar
        :items="actions"
        :states="states"
        :running="running"
        :run="run"
        :choice="slot.primary ? 'none' : choice"
        :class="className"
    >
        <template v-if="$slots.controls" #controls><slot name="controls" /></template>
        <template v-if="slot.primary" #primary><slot name="primary" /></template>
    </HeaderActionBar>
    <component :is="resourceActions.dialog" />
</template>
