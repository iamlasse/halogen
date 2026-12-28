<script setup lang="ts">
import { type Action, type ActionItem, type RecordActionState } from '@halogenhq/core';
import { Fragment, computed, h, type VNode } from 'vue';
import ActionGroupMenu from '@/components/actions/action-group-menu.vue';
import ActionMenuItem from '@/components/actions/action-menu-item.vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import MenuItems from '@/components/actions/menu-items.vue';
import { groupKey, headerSlots, type PrimaryChoice } from '@/components/actions/header-actions';
import Toolbar, { type ToolbarItem } from '@/components/patterns/toolbar.vue';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';
import { useTranslator } from '@/lib/i18n';
import { useFoldsActions } from '@/components/patterns/page-header';

const {
    items,
    states,
    running,
    run,
    choice,
    primary,
    controls,
    label,
    class: className,
} = defineProps<{
    items: ActionItem[];
    // The bar doesn't show an action without a state.
    states: Record<string, RecordActionState>;
    running?: string;
    // A modal that the action opens returns the focus to `trigger`.
    run: (action: Action, trigger: HTMLElement | null) => void;
    choice: PrimaryChoice;
    // The page's own primary control, such as a list's New button, in place of an action's.
    primary?: () => VNode;
    // The page's own controls, such as its Discussion button, which sit before the primary one and never leave the row.
    controls?: () => VNode;
    // A bar that isn't the page's, as a relation manager's, names itself apart from the page header's.
    label?: string;
    class?: string;
}>();

const t = useTranslator();
// The page header's bar folds into its More menu on a phone, where the title is the page's own.
const isFolded = useFoldsActions();

const slots = computed(() => headerSlots(items, (action) => !!states[action.name], choice));

const trigger = (action: Action, style: Partial<Action>) =>
    h(ActionTrigger, {
        action: { ...action, size: action.size ?? 'md', ...style },
        state: states[action.name],
        view: 'button',
        running: running === action.name,
        onRun: (element: HTMLElement) => run(action, element),
    });

const menuItem = (action: Action) =>
    // The menu closes on run, and the focus returns to the "More" trigger by itself.
    h(ActionMenuItem, {
        action,
        state: states[action.name],
        running: running === action.name,
        onRun: () => run(action, null),
    });

const toolbar = computed<ToolbarItem[]>(() =>
    slots.value.rest.map((item) =>
        'group' in item
            ? {
                  key: groupKey(item),
                  control: () =>
                      h(ActionGroupMenu, {
                          group: { ...item, size: item.size ?? 'md' },
                          states,
                          running,
                          onRun: (action: Action, trigger: HTMLElement | null) => run(action, trigger),
                      }),
                  menuItem: () =>
                      h(DropdownMenuGroup, () => [
                          item.label ? h(DropdownMenuLabel, () => item.label) : null,
                          h(MenuItems, {
                              items: item.group,
                              states,
                              running,
                              onRun: (action: Action) => run(action, null),
                          }),
                      ]),
              }
            : {
                  key: item.name,
                  control: () => trigger(item as Action, { outlined: true }),
                  menuItem: () => menuItem(item as Action),
              },
    ),
);

const filled = computed(() =>
    slots.value.primary
        ? () => trigger(slots.value.primary!, { color: slots.value.primary!.color ?? 'primary', outlined: false })
        : undefined,
);
const end = computed(() => primary ?? filled.value);

const menuEnd = computed(() => {
    const { folded, destructive } = slots.value;
    if (folded.length === 0 && destructive.length === 0) return undefined;
    return () =>
        h(Fragment, [
            ...folded.flatMap((group, index) => [
                index > 0 ? h(DropdownMenuSeparator) : null,
                h(DropdownMenuGroup, () => [
                    group.label ? h(DropdownMenuLabel, () => group.label) : null,
                    h(MenuItems, {
                        items: group.group,
                        states,
                        running,
                        onRun: (action: Action) => run(action, null),
                    }),
                ]),
            ]),
            folded.length > 0 && destructive.length > 0 ? h(DropdownMenuSeparator) : null,
            ...destructive.map(menuItem),
        ]);
});

const empty = computed(
    () =>
        toolbar.value.length === 0 &&
        !end.value &&
        !controls &&
        slots.value.folded.length === 0 &&
        slots.value.destructive.length === 0,
);
</script>

<template>
    <Toolbar
        v-if="!empty"
        :items="toolbar"
        :primary="
            controls
                ? // The toolbar's own gap, so that the page's controls sit as its actions do.
                  () => h('div', { class: 'flex items-center gap-2' }, [controls(), end ? end() : null])
                : end
        "
        :menu-end="menuEnd"
        :is-folded="isFolded"
        :label="label ?? t('layout.page_actions')"
        :class="className"
    />
</template>
