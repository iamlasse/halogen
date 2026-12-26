<script setup lang="ts">
import { type Action, type ActionItem, type RecordActionState } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { computed } from 'vue';
import ActionMenuItem from '@/components/actions/action-menu-item.vue';
import { builtinName } from '@/components/actions/builtin-actions';
import { isGroup, sectionKey } from '@/components/actions/shared-menus';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';

// A menu's items, by what the group holds: an action, or a section of more, which gets a label of its own and a line
// above it. The built-in Delete gets a line above it too, so that it stands apart from what comes before.
const {
    items,
    states,
    running,
    bulk = false,
} = defineProps<{
    items: ActionItem[];
    // By the action's name. The menu shows no action without a state.
    states: Record<string, RecordActionState>;
    running?: string;
    bulk?: boolean;
}>();

const emit = defineEmits<{ run: [action: Action] }>();

const shown = computed(() =>
    items.filter((item) =>
        isGroup(item) ? actionsOf(item.group).some((action) => states[action.name]) : states[item.name],
    ),
);
</script>

<template>
    <template v-for="(item, index) in shown" :key="isGroup(item) ? sectionKey(item) : item.name">
        <template v-if="isGroup(item)">
            <DropdownMenuSeparator v-if="index > 0" />
            <DropdownMenuGroup>
                <DropdownMenuLabel v-if="item.label">{{ item.label }}</DropdownMenuLabel>
                <MenuItems
                    :items="item.group"
                    :states="states"
                    :running="running"
                    :bulk="bulk"
                    @run="emit('run', $event)"
                />
            </DropdownMenuGroup>
            <DropdownMenuSeparator v-if="index < shown.length - 1 && !isGroup(shown[index + 1])" />
        </template>
        <template v-else>
            <DropdownMenuSeparator v-if="index > 0 && builtinName(item) === 'delete' && !isGroup(shown[index - 1])" />
            <ActionMenuItem
                :action="item"
                :state="states[item.name]"
                :running="running === item.name"
                :bulk="bulk"
                @run="emit('run', item)"
            />
        </template>
    </template>
</template>
