<script setup lang="ts">
import type { ActionGroup } from '@halogenhq/core';
import { computed, provide } from 'vue';
import MenuContent from '@/components/actions/menu-content.vue';
import { SHARED_MENUS, type MenuController, type MenuTarget } from '@/components/actions/shared-menus';
import DropdownMenu from '@/components/ui/dropdown-menu/dropdown-menu.vue';
import { createMenuController } from '@ui-sdk/vue/menu';

// One menu for each of `groups`, which the rows in the default slot share. Its items are drawn as the list renders
// (the `items` slot), so an open menu follows its row.
const { groups } = defineProps<{ groups: ActionGroup[] }>();

// By their place, so that a menu stays open when a visit brings the groups anew.
const placed: MenuController[] = [];
const controllerAt = (index: number): MenuController => (placed[index] ??= createMenuController<MenuTarget>());

const shared = computed(() => new Map(groups.map((group, index) => [group, controllerAt(index)])));
provide(SHARED_MENUS, shared);
</script>

<template>
    <slot />
    <DropdownMenu v-for="(group, index) in groups" :key="index" :controller="controllerAt(index)">
        <MenuContent :group="group">
            <template #default="{ state }">
                <slot v-if="state?.payload" name="items" :group="group" :target="state.payload as MenuTarget" />
            </template>
        </MenuContent>
    </DropdownMenu>
</template>
