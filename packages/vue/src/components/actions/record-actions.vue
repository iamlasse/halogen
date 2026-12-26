<script setup lang="ts">
import type { Action, ActionItem, ActionView, RecordActionState, Resource, ResourceRecord } from '@halogenhq/core';
import { actionsOf, type RunOptions } from '@halogenhq/core/action-run';
import { computed, type MaybeRefOrGetter } from 'vue';
import RecordActionTrigger from '@/components/actions/record-action-trigger.vue';
import { recordActionRun, type SelectedRecords } from '@/components/actions/record-actions';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { useActionKeyBindings } from '@/lib/use-key-bindings';

// A record's actions, each as its trigger: single actions, and groups that open a menu or join their buttons. The
// built-in Edit and View are links to the record's pages. An action that the policy denies with
// `authorizationNotification` shows the denial as a toast, and doesn't run.
const {
    items,
    states,
    resource,
    record,
    recordUrl,
    resourceUrl,
    runner,
    view,
    class: className,
    inline = false,
    selected,
    tableProp,
} = defineProps<{
    // Such as the table's `recordActions`.
    items: ActionItem[];
    // By the action's name. The record doesn't show an action without a state.
    states: Record<string, RecordActionState>;
    resource: Resource;
    record: ResourceRecord;
    // The record's actions run under it.
    recordUrl: string;
    // The actions that run on no record, such as a page header's, run under it.
    resourceUrl?: string;
    runner: {
        run: (action: Action, url: string, trigger: HTMLElement | null, options?: RunOptions) => void;
        running: MaybeRefOrGetter<string | null>;
    };
    // For an action that doesn't say its own.
    view: ActionView;
    class?: string;
    // A place that is a line of text, as an entry's suffix or a record's card, keeps the triggers that high.
    inline?: boolean;
    selected?: SelectedRecords;
    tableProp?: string;
}>();

const t = useTranslator();

const shown = computed(() =>
    recordActionRun({ items, states, resource, record, recordUrl, resourceUrl, runner, selected, tableProp }, t),
);

useActionKeyBindings(
    () => actionsOf(items),
    () => shown.value,
);
</script>

<template>
    <div :class="cn('flex items-center justify-end gap-3', className)">
        <RecordActionTrigger
            v-for="(item, index) in items"
            :key="index"
            :item="item"
            :states="shown.states"
            :view="view"
            :running="shown.running"
            :run="shown.run"
            :inline="inline"
        />
    </div>
</template>
