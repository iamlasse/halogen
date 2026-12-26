<script setup lang="ts">
import type { ActionItem, ActionView, RecordActionState } from '@halogenhq/core';
import ActionGroupMenu from '@/components/actions/action-group-menu.vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import { isGroup } from '@/components/actions/shared-menus';
import type { ActionRun } from '@/lib/use-key-bindings';

// One item of a record's actions where it is drawn: a group opens its menu or joins its buttons, and a single action
// is a trigger. The record shows nothing for an action without a state.
const {
    item,
    states,
    view,
    running,
    run,
    inline = false,
    row,
} = defineProps<{
    item: ActionItem;
    // By the action's name.
    states: Record<string, RecordActionState>;
    // For an action that doesn't say its own.
    view: ActionView;
    running?: string;
    run: ActionRun['run'];
    // A place that is a line of text, as an entry's suffix or a record's card, keeps the trigger that high.
    inline?: boolean;
    // The key of the table's row that it is on, which a menu that the rows share shows.
    row?: string;
}>();
</script>

<template>
    <ActionGroupMenu
        v-if="isGroup(item)"
        :group="item"
        :states="states"
        :running="running"
        :inline="inline"
        :row="row"
        @run="run"
    />
    <ActionTrigger
        v-else-if="states[item.name]"
        :action="item"
        :state="states[item.name]"
        :view="view"
        :running="running === item.name"
        :inline="inline"
        @run="(element) => run(item, element)"
    />
</template>
