<script setup lang="ts">
import { resolveUrl, type Action, type ActionItem, type RecordActionState } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { usePage } from '@inertiajs/vue3';
import { computed, toValue, type VNode } from 'vue';
import HeaderActionBar from '@/components/actions/header-action-bar.vue';
import { linkedOnNone } from '@/components/actions/header-actions';
import { useActionRunner, type ActionRunner } from '@/lib/use-action-runner';
import { useActionLink } from '@/lib/use-action-link';
import { useActionKeyBindings } from '@/lib/use-key-bindings';
import { toast } from '@/lib/toast';

// A page's actions run on no record, at the page's own URL, whatever draws its content.
const {
    actions: items,
    states,
    controls,
} = defineProps<{
    actions: ActionItem[];
    states: Record<string, RecordActionState>;
    controls?: () => VNode;
}>();

const page = usePage<{ url: string; panel: { path: string } }>();
const url = computed(() => resolveUrl(page.props.url).pathname);
const runner: ActionRunner = useActionRunner({
    slug: computed(() => url.value.slice(page.props.panel.path.length + 1)).value,
    resourceUrl: url.value,
});
const actions = actionsOf(items);
const endpoint = (action: Action) => `${url.value}/actions/${encodeURIComponent(action.name)}`;
const run = (action: Action, trigger: HTMLElement | null) => {
    const denial = states[action.name]?.authorizationNotification;
    if (denial) return void toast({ status: 'danger', title: denial });
    runner.run(action, endpoint(action), trigger);
};
const running = actions.find((action) => toValue(runner.running) === endpoint(action))?.name;
useActionKeyBindings(
    () => actions,
    () => ({ states, run, running }),
);
useActionLink((link) => {
    const action = linkedOnNone(link, actions, states);
    if (action) run(action, null);
    return action !== undefined;
});
</script>

<template>
    <!-- The runner's action modal is the disclosed trim. -->
    <HeaderActionBar :items="items" :states="states" :running="running" :run="run" choice="auto" :controls="controls" />
</template>
