<script setup lang="ts">
import {
    isSafeUrl,
    isPanelUrl,
    pathOf,
    type Action,
    type ActionView,
    type ContainerSize,
    type RecordActionState,
} from '@halogenhq/core';
import { cn } from '@/lib/cn';
import { Link } from '@inertiajs/vue3';
import { computed, mergeProps } from 'vue';
import { startsAction } from '@/components/actions/action-chunks';
import { usePopupContainer } from '@/components/patterns/popup-container';
import ActionTriggerContent from '@/components/actions/action-trigger-content.vue';
import { actionLabel, builtinName } from '@/components/actions/builtin-actions';
import ActionButton from '@/components/patterns/action-button.vue';
import Reason from '@/components/patterns/reason.vue';
import Tip from '@/components/patterns/tip.vue';
import { usePanel } from '@/lib/panel-context';
import { useTranslator } from '@/lib/i18n';

const {
    action: schema,
    state,
    view: fallbackView,
    running = false,
    bulk = false,
    joined = false,
    modelLabel,
    inline = false,
    hint = false,
} = defineProps<{
    action: Action;
    state: RecordActionState;
    // What the place draws when the action sets no view: a link in a table's rows, a button in a page's header.
    view: ActionView;
    running?: boolean;
    bulk?: boolean;
    joined?: boolean;
    // The model a built-in create makes, which names the trigger "New :label".
    modelLabel?: string;
    // A line of text, as a record's card or an entry's suffix, which the trigger keeps to.
    inline?: boolean;
    // A field's hint, whose line of text a link joins as a link.
    hint?: boolean;
}>();

const emit = defineEmits<{ run: [trigger: HTMLElement] }>();

const panel = usePanel();
const t = useTranslator();
// A joined group's popups render beside the group.
const container = usePopupContainer();

const shown = computed((): Action => ({
    ...schema,
    label: state.label ?? schema.label,
    icon: state.icon ?? schema.icon,
    color: state.color ?? schema.color,
    badge: state.badge ?? schema.badge,
}));

const label = computed(() => actionLabel(shown.value, t, bulk, modelLabel));
const view = computed(() => shown.value.view ?? fallbackView);
const builtin = computed(() => builtinName(shown.value) !== undefined);

// Only an icon can stand for the label, so an action without one shows its label at every width.
const labeledFrom = computed(() => (builtin.value || shown.value.icon ? shown.value.labeledFrom : undefined));
const hasIcon = computed(() =>
    builtin.value ? view.value === 'iconButton' || !!labeledFrom.value : !!shown.value.icon,
);

// An icon whose label hides, as an icon button's or a narrow container's, shows the label as its tooltip.
const tooltip = computed(
    () =>
        state.tooltip ??
        shown.value.tooltip ??
        (view.value === 'iconButton' || labeledFrom.value ? label.value : undefined),
);

// A disabled trigger stays focusable and says why.
const reason = computed(() => (state.disabled ? (state.tooltip ?? shown.value.tooltip) : undefined));

const buttonProps = computed(() => ({
    view: view.value,
    size: shown.value.size,
    color: shown.value.color,
    outlined: shown.value.outlined,
    joined,
    inline,
    hint,
    'aria-label': view.value === 'iconButton' || labeledFrom.value ? label.value : undefined,
    // The selection bar draws the trigger under a coarse pointer's target.
    class: bulk ? 'relative hit-area' : undefined,
}));

const start = computed(() => startsAction(schema));

// A link in a new tab gets no access to the panel's window, and a built-in action's page is the panel's, at the path
// of the URL that the application's own URL builds.
const link = computed(() => {
    // An action that opens a modal, or that the user may not run, is a button rather than a link to its page.
    if (!state.url || state.disabled || schema.inModal || !isSafeUrl(state.url)) return undefined;
    if (shown.value.openUrlInNewTab) return { is: 'a', href: state.url, target: '_blank', rel: 'noopener noreferrer' };
    if (builtinName(shown.value)) return { is: Link, href: pathOf(state.url) };
    return { is: isPanelUrl(state.url, panel.value.path) ? Link : 'a', href: state.url };
});

// An icon whose label hides until the container is wide enough stands down once the label shows.
const ICON_UNTIL: Record<ContainerSize, string> = {
    xs: '@xs:hidden',
    sm: '@sm:hidden',
    md: '@md:hidden',
    lg: '@lg:hidden',
    xl: '@xl:hidden',
    '2xl': '@2xl:hidden',
    '3xl': '@3xl:hidden',
    '4xl': '@4xl:hidden',
    '5xl': '@5xl:hidden',
    '6xl': '@6xl:hidden',
    '7xl': '@7xl:hidden',
};

const iconClass = computed(() =>
    builtin.value && view.value !== 'iconButton' && labeledFrom.value ? ICON_UNTIL[labeledFrom.value] : undefined,
);

const runs = (event: MouseEvent) => emit('run', event.currentTarget as HTMLElement);
</script>

<!-- A joined group's popups render beside it: its child rules would round the last popup as its last button
     (shadcn-ui/ui#13019). The group's container comes with the group's slice. -->
<template>
    <Reason v-if="reason" :text="reason" :container="container">
        <template #default="{ props }">
            <ActionButton
                v-bind="mergeProps(buttonProps, props)"
                aria-disabled="true"
                :class="cn(buttonProps.class, 'cursor-not-allowed opacity-50')"
            >
                <ActionTriggerContent
                    :action="shown"
                    :view="view"
                    :style="shown"
                    :label
                    :has-icon="hasIcon"
                    :icon-class="iconClass"
                    :running="false"
                />
            </ActionButton>
        </template>
    </Reason>
    <Tip v-else-if="tooltip" :text="tooltip" :container="container">
        <template #trigger="{ props }">
            <ActionButton v-if="link" v-bind="mergeProps(buttonProps, props)">
                <template #render="render">
                    <component :is="link.is" v-bind="mergeProps(render.props ?? render, props, link)">
                        <ActionTriggerContent
                            :action="shown"
                            :view="view"
                            :style="shown"
                            :label
                            :has-icon="hasIcon"
                            :icon-class="iconClass"
                            :running="false"
                        />
                    </component>
                </template>
            </ActionButton>
            <ActionButton
                v-else
                v-bind="mergeProps(buttonProps, props, start)"
                :disabled="state.disabled === true || running"
                focusable-when-disabled
                :aria-busy="running || undefined"
                @click="runs"
            >
                <ActionTriggerContent
                    :action="shown"
                    :view="view"
                    :style="shown"
                    :label
                    :has-icon="hasIcon"
                    :icon-class="iconClass"
                    :running="running"
                />
            </ActionButton>
        </template>
    </Tip>
    <template v-else>
        <ActionButton v-if="link" v-bind="buttonProps">
            <template #render="render">
                <component :is="link.is" v-bind="mergeProps(render.props ?? render, link)">
                    <ActionTriggerContent
                        :action="shown"
                        :view="view"
                        :style="shown"
                        :label
                        :has-icon="hasIcon"
                        :icon-class="iconClass"
                        :running="false"
                    />
                </component>
            </template>
        </ActionButton>
        <ActionButton
            v-else
            v-bind="mergeProps(buttonProps, start)"
            :disabled="state.disabled === true || running"
            focusable-when-disabled
            :aria-busy="running || undefined"
            @click="runs"
        >
            <ActionTriggerContent
                :action="shown"
                :view="view"
                :style="shown"
                :label
                :has-icon="hasIcon"
                :icon-class="iconClass"
                :running="running"
            />
        </ActionButton>
    </template>
</template>
