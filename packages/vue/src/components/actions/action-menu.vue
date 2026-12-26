<script setup lang="ts">
import { type Action, type ActionGroup, type RecordActionState } from '@halogenhq/core';
import { MoreHorizontalIcon } from '@lucide/vue';
import { computed, defineComponent, h, inject, mergeProps, ref } from 'vue';
import Icon from '@/components/icon.vue';
import MenuContent from '@/components/actions/menu-content.vue';
import MenuItems from '@/components/actions/menu-items.vue';
import { SHARED_MENUS, type MenuTarget } from '@/components/actions/shared-menus';
import TriggerContent from '@/components/actions/trigger-content.vue';
import ActionButton from '@/components/patterns/action-button.vue';
import { usePopupContainer } from '@/components/patterns/popup-container';
import Tip from '@/components/patterns/tip.vue';
import DropdownMenu from '@/components/ui/dropdown-menu/dropdown-menu.vue';
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/dropdown-menu-trigger.vue';
import { useTranslator } from '@/lib/i18n';

// A group that opens a menu. On a list's rows the menu is the rows' shared one (`SharedMenus`): this draws only what
// opens it, and the shared menu draws the items of the row that opened it.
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
    // By the action's name. The menu shows no action without a state.
    states: Record<string, RecordActionState>;
    running?: string;
    bulk?: boolean;
    joined?: boolean;
    // A place that is a line of text, as a record's card, keeps the trigger that high.
    inline?: boolean;
    // The key of the row that the group is on, which a menu that the rows share shows.
    row?: string;
}>();

const emit = defineEmits<{ run: [action: Action, trigger: HTMLElement | null] }>();

const t = useTranslator();
const menus = inject(SHARED_MENUS, null);
// The menu the rows share, when the group has one.
const shared = computed(() => menus?.value.get(group));
const container = usePopupContainer();
const trigger = ref<HTMLElement | null>(null);
// A template ref on a component holds the component, not its element.
const setTrigger = (element: unknown) => {
    trigger.value = ((element as { $el?: HTMLElement } | null)?.$el ?? element ?? null) as HTMLElement | null;
};

const view = computed(() => group.view ?? (bulk ? 'button' : 'iconButton'));
const label = computed(() => group.label ?? t(bulk ? 'table.actions.open_bulk' : 'table.actions.open'));
const iconButton = computed(() => view.value === 'iconButton');
// An icon button shows the group's own label or tooltip as its tooltip; the default "Open actions" needs none.
const tooltip = computed(() => group.tooltip ?? (iconButton.value ? group.label : undefined));
// What a shared menu shows on the row that opened it.
const payload = computed<MenuTarget | undefined>(() => (row === undefined ? undefined : { row, trigger }));

const buttonProps = computed(() => ({
    view: view.value,
    size: group.size,
    color: group.color,
    outlined: group.outlined,
    joined,
    inline,
    'aria-label': iconButton.value || group.labeledFrom ? label.value : undefined,
}));

// The button that opens the menu, which a tip may name: it takes the tip's own props then (`tip`).
const Opener = defineComponent({
    props: { tip: { type: Object as () => Record<string, unknown>, default: undefined } },
    setup: (props) => () =>
        h(
            DropdownMenuTrigger,
            { controller: shared.value, payload: payload.value },
            {
                render: ({ props: menu }: { props: Record<string, unknown> }) =>
                    h(ActionButton, mergeProps(buttonProps.value, menu, props.tip ?? {}, { ref: setTrigger }), () => [
                        h(
                            TriggerContent,
                            { view: view.value, style: group, label: label.value },
                            {
                                icon: () =>
                                    group.icon
                                        ? h(Icon, { name: group.icon })
                                        : iconButton.value
                                          ? h(MoreHorizontalIcon)
                                          : null,
                            },
                        ),
                    ]),
            },
        ),
});
</script>

<template>
    <DropdownMenu :controller="shared">
        <Tip v-if="tooltip" :text="tooltip" :container="container">
            <template #trigger="{ props }">
                <Opener :tip="props" />
            </template>
        </Tip>
        <Opener v-else />
        <MenuContent v-if="!shared" :group="group" :container="container">
            <MenuItems
                :items="group.group"
                :states="states"
                :running="running"
                :bulk="bulk"
                @run="emit('run', $event, trigger)"
            />
        </MenuContent>
    </DropdownMenu>
</template>
