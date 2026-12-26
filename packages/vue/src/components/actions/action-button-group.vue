<script setup lang="ts">
import { type Action, type ActionGroup, type RecordActionState } from '@halogenhq/core';
import { ref } from 'vue';
import ActionMenu from '@/components/actions/action-menu.vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import { isGroup, sectionKey } from '@/components/actions/shared-menus';
import { providePopupContainer } from '@/components/patterns/popup-container';
import ButtonGroup from '@/components/ui/button-group/button-group.vue';

// A group that joins its buttons: each of its actions as a button, and each section as a menu of its own at the row's
// end. The tooltips and menus render beside the group, so that its corners stay its first and last buttons'.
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
    // By the action's name. The group shows no action without a state.
    states: Record<string, RecordActionState>;
    running?: string;
    bulk?: boolean;
    // Part of a joined group of buttons.
    joined?: boolean;
    // A place that is a line of text, as a record's card, keeps the triggers that high.
    inline?: boolean;
    // The key of the row that the group is on, which a menu that the rows share shows.
    row?: string;
}>();

const emit = defineEmits<{ run: [action: Action, trigger: HTMLElement | null] }>();

const container = ref<HTMLElement | null>(null);
providePopupContainer(container);

// The group's own look, which an action's own settings override.
const actionOf = (item: Exclude<(typeof group.group)[number], ActionGroup>) => ({
    outlined: group.outlined,
    size: group.size,
    ...item,
});
</script>

<template>
    <ButtonGroup>
        <template v-for="item in group.group" :key="isGroup(item) ? sectionKey(item) : item.name">
            <!-- A section is a menu of its own, or a group joined in its turn. -->
            <ActionButtonGroup
                v-if="isGroup(item) && item.buttonGroup"
                :group="item"
                :states="states"
                :running="running"
                :bulk="bulk"
                joined
                :inline="inline"
                :row="row"
                @run="(action, trigger) => emit('run', action, trigger)"
            />
            <ActionMenu
                v-else-if="isGroup(item)"
                :group="item"
                :states="states"
                :running="running"
                :bulk="bulk"
                joined
                :inline="inline"
                :row="row"
                @run="(action, trigger) => emit('run', action, trigger)"
            />
            <ActionTrigger
                v-else-if="states[item.name]"
                :action="actionOf(item)"
                :state="states[item.name]"
                view="button"
                :running="running === item.name"
                :bulk="bulk"
                joined
                :inline="inline"
                @run="(trigger) => emit('run', item, trigger)"
            />
        </template>
    </ButtonGroup>
    <span ref="container" class="contents" />
</template>
