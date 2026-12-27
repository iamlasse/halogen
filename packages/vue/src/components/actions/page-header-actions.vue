<script setup lang="ts">
import { actionsOf } from '@halogenhq/core/action-run';
import { resolveUrl, type Action, type ActionItem, type RecordActionState } from '@halogenhq/core';
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import HeaderActionBar from '@/components/actions/header-action-bar.vue';
import { linkedOnNone } from '@/components/actions/header-actions';
import { useActionRunner } from '@/lib/use-action-runner';
import { useActionLink } from '@/lib/use-action-link';
import { useActionKeyBindings } from '@/lib/use-key-bindings';
import { usePanel } from '@/lib/panel-context';
import { toast } from '@/lib/toast';

// A page's actions run on no record, at the page's own URL, whatever draws its content. An action that the policy
// denies with `authorizationNotification` shows the denial as a toast, and doesn't run.
const { actions: items, states } = defineProps<{
    actions: ActionItem[];
    states: Record<string, RecordActionState>;
}>();

const page = usePage();
const panel = usePanel();
// The page's own path, without its query, and the slug under the panel's it names.
const url = computed(() => resolveUrl(page.url).pathname);
const slug = computed(() => url.value.slice(panel.value.path.length + 1));
const runner = useActionRunner({ slug: slug.value, resourceUrl: url.value, uploads: { page: slug.value } });

const actions = computed(() => actionsOf(items));
const endpoint = (action: Action) => `${url.value}/actions/${encodeURIComponent(action.name)}`;
const run = (action: Action, trigger: HTMLElement | null) => {
    const denial = states[action.name]?.authorizationNotification;
    if (denial) return void toast({ status: 'danger', title: denial });
    runner.run(action, endpoint(action), trigger);
};
const running = computed(() => actions.value.find((action) => runner.running.value === endpoint(action))?.name);

useActionKeyBindings(
    () => actions.value,
    () => ({ states, run, running: running.value }),
);
useActionLink((link) => {
    const action = linkedOnNone(link, actions.value, states);
    if (action) run(action, null);
    return action !== undefined;
});
</script>

<template>
    <HeaderActionBar :items="items" :states="states" :running="running" :run="run" choice="auto">
        <template v-if="$slots.controls" #controls><slot name="controls" /></template>
    </HeaderActionBar>
</template>
