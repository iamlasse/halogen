import type { ActionGroup, ActionItem } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { createMenuController } from '@ui-sdk/vue/menu';
import type { ComputedRef, InjectionKey, Ref } from 'vue';

// What a menu controller of a shared menu holds: the row that opened it, and the trigger that opened it there.
export type MenuTarget = { row: string; trigger: Ref<HTMLElement | null> };

export type MenuController = ReturnType<typeof createMenuController<MenuTarget>>;

// The menus that the rows of a list share, each by the group that opens it.
export const SHARED_MENUS: InjectionKey<ComputedRef<Map<ActionGroup, MenuController>>> = Symbol('halogen-shared-menus');

export function isGroup(item: ActionItem): item is ActionGroup {
    return 'group' in item;
}

// The groups that each open a menu: the sections of a joined group, or the group itself.
export function menusOf(item: ActionItem): ActionGroup[] {
    return isGroup(item) ? (item.buttonGroup ? item.group.flatMap(menusOf) : [item]) : [];
}

// From the actions it holds, which keep their names wherever the section moves.
export function sectionKey(section: ActionGroup): string {
    return actionsOf(section.group)
        .map((action) => action.name)
        .join(' ');
}
