<script setup lang="ts">
import type { Action, ActionItem, ActionView, RecordActionState, Resource, ResourceRecord } from '@halogenhq/core';
import type { RunOptions } from '@halogenhq/core/action-run';
import { computed } from 'vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import { recordActionRun, type SelectedRecords } from '@/components/actions/record-actions';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import type { ActionRun } from '@/lib/use-key-bindings';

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
        running: string | null;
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

// shortcut: the group menus land with the tables' row slice — an infolist's suffix and header actions are single.
const singleActions = items.filter((item): item is Action => !('group' in item));

const shown = computed((): ActionRun =>
    recordActionRun(
        { items: singleActions, states, resource, record, recordUrl, resourceUrl, runner, selected, tableProp },
        t,
    ),
);
</script>

<template>
    <div :class="cn('flex items-center justify-end gap-3', className)">
        <template v-for="item in singleActions" :key="item.name">
            <ActionTrigger
                v-if="shown.states[item.name]"
                :action="item"
                :state="shown.states[item.name]"
                :view="view"
                :running="shown.running === item.name"
                :inline="inline"
                @run="(element) => shown.run(item, element)"
            />
        </template>
    </div>
</template>
