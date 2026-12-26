<script setup lang="ts">
import type { Action, ActionItem, ActionView, RecordActionState, Resource, ResourceRecord } from '@halogenhq/core';
import { recordKey } from '@halogenhq/core';
import { actionsOf, type RunOptions } from '@halogenhq/core/action-run';
import type { MaybeRefOrGetter } from 'vue';
import { computed } from 'vue';
import RecordActionTrigger from '@/components/actions/record-action-trigger.vue';
import { isShown, recordActionRun, type RowSlots, type SelectedRecords } from '@/components/actions/record-actions';
import { useTranslator } from '@/lib/i18n';

// A table row's actions: the one slot it shows inline and its trailing menu (see `rowSlots`). A slot that this row
// leaves empty, but another row fills, keeps its room, so that the rows line up.
const {
    items,
    states,
    resource,
    record,
    recordUrl,
    resourceUrl,
    runner,
    view,
    slots,
    reserved,
    selected,
    tableProp,
    inline = false,
} = defineProps<{
    items: ActionItem[];
    // By the action's name. The record doesn't show an action without a state.
    states: Record<string, RecordActionState>;
    resource: Resource;
    record: ResourceRecord;
    // The record's actions run under it.
    recordUrl: string;
    // The actions that run on no record run under it.
    resourceUrl?: string;
    runner: {
        run: (action: Action, url: string, trigger: HTMLElement | null, options?: RunOptions) => void;
        running: MaybeRefOrGetter<string | null>;
    };
    // For an action that doesn't say its own.
    view: ActionView;
    slots: RowSlots;
    // The slots that any row of the page fills, which every row keeps room for.
    reserved: { primary: boolean; menu: boolean };
    selected?: SelectedRecords;
    tableProp?: string;
    // A place that is a line of text, as a record's card, keeps the triggers that high.
    inline?: boolean;
}>();

const shown = computed(() =>
    recordActionRun(
        { items, states, resource, record, recordUrl, resourceUrl, runner, selected, tableProp },
        useTranslator(),
    ),
);

// The key of the table's row that they are on, which a menu that the rows share shows.
const row = computed(() => recordKey(resource, record));

// An invisible copy of a slot's trigger, which holds its width: every action shown, and none running.
const placeholder = (item: ActionItem): Record<string, RecordActionState> =>
    Object.fromEntries(actionsOf([item]).map((action) => [action.name, {}]));
const noop = () => {};
</script>

<template>
    <div class="flex items-center justify-end gap-3">
        <template v-if="slots.primary">
            <RecordActionTrigger
                v-if="isShown(slots.primary, shown.states)"
                :item="slots.primary"
                :states="shown.states"
                :view="view"
                :running="shown.running"
                :run="shown.run"
                :inline="inline"
                :row="row"
            />
            <span v-else-if="reserved.primary" class="invisible" aria-hidden="true">
                <RecordActionTrigger
                    :item="slots.primary"
                    :states="placeholder(slots.primary)"
                    :view="view"
                    :run="noop"
                    :inline="inline"
                    :row="row"
                />
            </span>
        </template>
        <template v-if="slots.menu">
            <RecordActionTrigger
                v-if="isShown(slots.menu, shown.states)"
                :item="slots.menu"
                :states="shown.states"
                :view="view"
                :running="shown.running"
                :run="shown.run"
                :inline="inline"
                :row="row"
            />
            <span v-else-if="reserved.menu" class="invisible" aria-hidden="true">
                <RecordActionTrigger
                    :item="slots.menu"
                    :states="placeholder(slots.menu)"
                    :view="view"
                    :run="noop"
                    :inline="inline"
                    :row="row"
                />
            </span>
        </template>
    </div>
</template>
