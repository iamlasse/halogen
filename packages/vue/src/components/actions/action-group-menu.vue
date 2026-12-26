<script setup lang="ts">
import { type Action, type ActionGroup, type RecordActionState } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { computed } from 'vue';
import ActionButtonGroup from '@/components/actions/action-button-group.vue';
import ActionMenu from '@/components/actions/action-menu.vue';

// A group of actions on a record: a menu that opens from one trigger, or its buttons joined in a row.
const {
    group,
    states,
    running,
    bulk = false,
    joined = false,
    inline = false,
    row,
} = defineProps<{
    group: ActionGroup;
    // By the action's name. The group shows nothing when no action of it has a state.
    states: Record<string, RecordActionState>;
    running?: string;
    bulk?: boolean;
    joined?: boolean;
    // A place that is a line of text, as a record's card, keeps the triggers that high.
    inline?: boolean;
    // The key of the row that the group is on, which a menu that the rows share shows.
    row?: string;
}>();

const emit = defineEmits<{ run: [action: Action, trigger: HTMLElement | null] }>();

const shown = computed(() => actionsOf(group.group).some((action) => states[action.name]));
</script>

<template>
    <ActionButtonGroup
        v-if="group.buttonGroup && shown"
        :group="group"
        :states="states"
        :running="running"
        :bulk="bulk"
        :joined="joined"
        :inline="inline"
        :row="row"
        @run="(action, trigger) => emit('run', action, trigger)"
    />
    <ActionMenu
        v-else-if="shown"
        :group="group"
        :states="states"
        :running="running"
        :bulk="bulk"
        :joined="joined"
        :inline="inline"
        :row="row"
        @run="(action, trigger) => emit('run', action, trigger)"
    />
</template>
