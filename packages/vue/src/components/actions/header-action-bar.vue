<script setup lang="ts">
import type { Action, ActionItem, RecordActionState } from '@halogenhq/core';
import { computed, createCommentVNode, h, ref, useSlots, type VNode } from 'vue';
import ActionGroupMenu from '@/components/actions/action-group-menu.vue';
import ActionMenuItem from '@/components/actions/action-menu-item.vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import { headerSlots, type PrimaryChoice } from '@/components/actions/header-actions';
import MenuItems from '@/components/actions/menu-items.vue';
import { isGroup, sectionKey } from '@/components/actions/shared-menus';
import Toolbar, { type ToolbarItem } from '@/components/patterns/toolbar.vue';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';
import { useTranslator } from '@/lib/i18n';

// A page header's actions in one row: the outlined ones, a filled primary one at the row's end, and the rest in the
// "More" menu, which ends with the destructive ones. A control that doesn't fit moves into the menu.
const {
    items,
    // The bar doesn't show an action without a state.
    states,
    running,
    // A modal that the action opens returns the focus to `trigger`.
    run,
    choice,
    label,
    class: className,
} = defineProps<{
    items: ActionItem[];
    states: Record<string, RecordActionState>;
    running?: string;
    run: (action: Action, trigger: HTMLElement | null) => void;
    choice: PrimaryChoice;
    // A bar that isn't the page's, as a relation manager's, names itself apart from the page header's.
    label?: string;
    class?: string;
}>();

// `primary` is the page's own primary control, such as a list's New button, in place of an action's. `controls` are the
// page's own controls, such as its Discussion button, which sit before the primary one and never leave the row.
const slot = useSlots();
const t = useTranslator();
// A template ref on a component holds the component, not its element.
const bar = ref<{ $el: HTMLElement } | null>(null);

const placed = computed(() => headerSlots(items, (action) => !!states[action.name], choice));

// The "More" button, where the focus returns once a modal that a menu item opened has closed.
const more = (): HTMLElement | null => bar.value?.$el.querySelector<HTMLElement>('[data-toolbar-more] button') ?? null;

const trigger = (action: Action, style: Partial<Action>): VNode =>
    h(ActionTrigger, {
        action: { ...action, size: action.size ?? 'md', ...style },
        state: states[action.name],
        view: 'button',
        running: running === action.name,
        onRun: (element: HTMLElement) => run(action, element),
    });

const menuItem = (action: Action): VNode =>
    h(ActionMenuItem, {
        key: action.name,
        action,
        state: states[action.name],
        running: running === action.name,
        onRun: () => run(action, more()),
    });

const itemsOf = (group: ActionItem[]): VNode =>
    h(MenuItems, { items: group, states, running, onRun: (action: Action) => run(action, more()) });

// A group in the "More" menu: a section, with its label where it has one.
const section = (group: Exclude<ActionItem, Action>, labelled: boolean): VNode =>
    h(DropdownMenuGroup, null, [
        ...(labelled && group.label ? [h(DropdownMenuLabel, null, { default: () => group.label })] : []),
        itemsOf(group.group),
    ]);

const toolbar = computed<ToolbarItem[]>(() =>
    placed.value.rest.map((item) =>
        isGroup(item)
            ? {
                  key: sectionKey(item),
                  control: () =>
                      h(ActionGroupMenu, {
                          group: { ...item, size: item.size ?? 'md' },
                          states,
                          running,
                          onRun: run,
                      }),
                  menuItem: () => section(item, true),
              }
            : {
                  key: item.name,
                  control: () => trigger(item, { outlined: true }),
                  menuItem: () => menuItem(item),
              },
    ),
);

// What a slot holds, as one node.
const one = (nodes: VNode[] | undefined): VNode | undefined =>
    nodes && (nodes.length === 1 ? nodes[0] : h('div', null, nodes));

// The row's end: the page's own control, or else the filled action.
const end = (): VNode | undefined => {
    const primary = placed.value.primary;
    return (
        one(slot.primary?.()) ??
        (primary ? trigger(primary, { color: primary.color ?? 'primary', outlined: false }) : undefined)
    );
};
const hasEnd = computed(() => !!slot.primary || !!placed.value.primary);

const primary = (): VNode => {
    const last = end();
    // The toolbar's own gap, so that the page's controls sit as its actions do.
    const controls = slot.controls?.();
    // Only a row with an end, or with controls, asks for it.
    if (!controls) return last ?? createCommentVNode();
    return h('div', { class: 'flex items-center gap-2' }, last ? [...controls, last] : controls);
};

// The "More" menu ends with the folded groups, each a section, and then the destructive actions.
const menuEnd = (): VNode => {
    const { folded, destructive } = placed.value;
    const nodes: VNode[] = [];
    folded.forEach((group, index) =>
        nodes.push(...(index > 0 ? [h(DropdownMenuSeparator)] : []), section(group, false)),
    );
    if (folded.length > 0 && destructive.length > 0) nodes.push(h(DropdownMenuSeparator));
    nodes.push(...destructive.map(menuItem));
    return h('div', null, nodes);
};
const hasMenuEnd = computed(() => placed.value.folded.length > 0 || placed.value.destructive.length > 0);

const drawn = computed(() => toolbar.value.length > 0 || hasEnd.value || !!slot.controls || hasMenuEnd.value);
</script>

<template>
    <Toolbar
        v-if="drawn"
        ref="bar"
        :items="toolbar"
        :primary="hasEnd || slot.controls ? primary : undefined"
        :menu-end="hasMenuEnd ? menuEnd : undefined"
        :label="label ?? t('layout.page_actions')"
        :class="className"
    />
</template>
