<script setup lang="ts">
import {
    colorClass,
    failed,
    resourceCacheTag,
    shownFields,
    type Component,
    type FormValues,
    type UploadTarget,
} from '@halogenhq/core';
import { runBody, runUrl } from '@halogenhq/core/action-run';
import { hasWizard } from '@/components/layouts/wizard-actions';
// HANDOFF 17a: ActionIcon's `action` prop is the giant Action union, which h()'s overload resolution cannot
// represent — its component type rides as `Component`, its props checked by the compiler's looser path.
const ActionIconAny = ActionIcon as unknown as Component;
import { alignmentOf, optimistically } from '@/components/actions/action-modal-header';
import { h, computed, ref, type VNode } from 'vue';
import ActionIcon from '@/components/actions/action-icon.vue';
import { actionLabel } from '@/components/actions/builtin-actions';
import ActionModal from '@/components/actions/action-modal.vue';
import DisabledTrigger from '@/components/actions/disabled-trigger.vue';
import { controlSurface } from '@/components/fields/control-state';
import FormRenderer from '@/components/form/form-renderer.vue';
import InfolistRenderer from '@/components/infolist-renderer.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import RenderHook from '@/components/render-hook.vue';
import Toolbar from '@/components/patterns/toolbar.vue';
import type { ToolbarItem } from '@/components/patterns/toolbar.vue';
import Button from '@/components/patterns/button.vue';
import DropdownMenuItem from '@/components/ui/dropdown-menu/dropdown-menu-item.vue';
import SubmitButton from '@/components/submit-button.vue';
import { provideWizardActions } from '@/components/layouts/wizard-actions';
import type { ModalProps } from '@/components/actions/action-modal';
import { succeeded } from '@/components/actions/action-modal';
import { useFormSelector, useFormStore } from '@/lib/use-form-store';
import { useUnsavedChanges } from '@/lib/use-unsaved-changes';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';

// The form of an action's modal: its store over the record the modal loaded, its fields, the footer's row, and a
// footer action's own modal, which stacks over this one from this form's input.
const props = defineProps<
    ModalProps & {
        submit: string;
        // Runs once the form shows, after the record that the modal loads has arrived.
        onShown: () => void;
        className: string;
        footer: (buttons: unknown) => unknown;
        // As a bottom sheet's footer stacks them, rather than in one row.
        stacks: boolean;
        close: (open: boolean) => void;
        // The modal's box for the submit button's element, which its focus rules read.
        submitBox?: { el: HTMLButtonElement | null };
    }
>();

const t = useTranslator();
const components: Component[] = props.action.schema ?? [];
const NONE: Component[] = [];
const fill = computed(() => props.loaded.modal?.fill);
const record = computed(() => (fill.value ? filled(components, fill.value) : undefined));
const store = useFormStore(() => ({
    components,
    operation: 'create',
    record: record.value,
    endpoint: {
        method: 'post',
        url: props.url,
        ...((props.options.selection || props.options.input) && {
            wrap: (input: FormValues) => runBody(props.options.selection, { ...input, ...props.options.input }),
        }),
    },
    live: { url: `${props.url}/form-state` },
}));
// The modal asks before it closes by the form as it is then, not as it was last drawn.
defineExpose({ store });

const processing = useFormSelector(store, (form) => form.processing);
const busy = useFormSelector(store, (form) => form.processing || form.validating);
const target = computed(() => {
    const found = props.uploads ? uploadTarget(props.uploads, props.name, props.options.key) : undefined;
    return found ? { target: found } : undefined;
});
useUnsavedChanges(useFormSelector(store, (form) => form.isDirty));
props.onShown();

// A footer action opens its modal over this one from this modal's input, which Precognition validates first, and
// runs in its place: once it has run, both close.
const stacked = ref<{ action: ModalProps['action']; input: FormValues; trigger: HTMLElement } | null>(null);
const stackedOpen = ref(false);
const openFooter = (footerAction: ModalProps['action'], trigger: HTMLElement) => {
    const denial = props.loaded.modal?.footerActions?.[footerAction.name]?.authorizationNotification;
    if (denial) return void toast({ status: 'danger', title: denial });
    const { fields, submitted: input } = store.getSnapshot();
    const opened = () => {
        stacked.value = { action: footerAction, input, trigger };
        stackedOpen.value = true;
    };
    if (fields.length === 0) return opened();
    store.validate(
        fields.map(({ name }) => name),
        opened,
    );
};

const cancel = () =>
    h(
        Button,
        {
            type: 'button',
            variant: 'outline',
            class: cn('h-control', controlSurface),
            disabled: processing.value,
            onClick: () => props.close(false),
        },
        () => t('actions.cancel'),
    );

// A wizard in the modal may name its submit button itself. The box is the modal's, which the focus rules read.
const submitControl = (label = props.submit) =>
    h(
        SubmitButton,
        {
            ref: (el: unknown) => {
                if (props.submitBox)
                    props.submitBox.el = ((el as { $el?: HTMLButtonElement } | null)?.$el ??
                        null) as HTMLButtonElement | null;
            },
            class: props.action.color ? colorClass(props.action.color, 'solid') : undefined,
            pending: processing.value,
            disabled: busy.value,
        },
        () => label,
    );

// A record's modal says what each footer action is on the record: one without a state is hidden, a disabled one tells
// why, and a denied one toasts its denial. Any other modal shows them all, and the server authorizes each run.
const footerStates = computed(() => props.loaded.modal?.footerActions);
const footerActions = computed(() =>
    (props.action.extraFooterActions ?? []).filter(
        (footerAction) => !footerStates.value || footerStates.value[footerAction.name],
    ),
);
const disabledReason = (footerAction: ModalProps['action']) => {
    const state = footerStates.value?.[footerAction.name];
    return state?.disabled ? (state.tooltip ?? footerAction.tooltip ?? '') : undefined;
};
const footerControl = (footerAction: ModalProps['action']): VNode => {
    const content = () => [h(ActionIconAny, { action: footerAction, labelled: true }), actionLabel(footerAction, t)];
    const reason = disabledReason(footerAction);
    if (reason !== undefined) {
        // The trigger's recipe rides in one object prop (HANDOFF 17a): inline, the h() overload's union explodes.
        return h(
            DisabledTrigger,
            {
                button: { view: 'button', size: 'md' },
                reason,
            } as never,
            { default: content },
        );
    }
    return h(
        Button,
        {
            type: 'button',
            variant: 'outline',
            class: cn('h-control', controlSurface),
            disabled: busy.value || props.loaded.loading,
            onClick: (event: MouseEvent) => openFooter(footerAction, event.currentTarget as HTMLElement),
        },
        content,
    );
};
// The row under a modal without a wizard keeps Cancel longest, then the footer actions, and always the action's own.
const items = computed<ToolbarItem[]>(() => [
    {
        key: 'cancel',
        control: cancel,
        menuItem: () =>
            h(DropdownMenuItem, { disabled: processing.value, onClick: () => props.close(false) }, () =>
                t('actions.cancel'),
            ),
    },
    ...footerActions.value.map((footerAction) => ({
        key: footerAction.name,
        control: () => footerControl(footerAction),
        menuItem: () =>
            h(
                DropdownMenuItem,
                {
                    disabled: busy.value || props.loaded.loading || disabledReason(footerAction) !== undefined,
                    onClick: (event: MouseEvent) => openFooter(footerAction, event.currentTarget as HTMLElement),
                },
                () => [h(ActionIconAny, { action: footerAction }), actionLabel(footerAction, t)],
            ),
    })),
]);
const buttons = computed(() =>
    props.stacks
        ? [cancel(), ...footerActions.value.map(footerControl), submitControl()]
        : h(Toolbar, {
              items: items.value,
              primary: () => submitControl(),
              class: cn('w-full', alignmentOf(props.action).footer),
          }),
);

const wizard = hasWizard(components);
provideWizardActions({ submit: submitControl, cancel: cancel(), local: true });

const submitForm = (event: SubmitEvent) => {
    event.preventDefault();
    if (props.options.optimistic) return optimistically(props, t);
    store.submit(
        'post',
        runUrl(props.url, props.options.version),
        {
            ...(props.options.only && { only: props.options.only }),
            preserveScroll: true,
            invalidateCacheTags: resourceCacheTag(props.slug),
            onSuccess: (page) => !failed(page) && succeeded(props),
        },
        (input) => runBody(props.options.selection, { ...input, ...props.options.input }),
    );
};

// The footer action's modal over this one, drawn as one object so the template's narrowing holds.
const stackedProps = computed(() => {
    if (!stacked.value) return null;
    const { action, input, trigger } = stacked.value;
    return {
        action,
        url: `${props.url}.${encodeURIComponent(action.name)}`,
        name: `${props.name}.${action.name}`,
        resourceUrl: props.resourceUrl,
        slug: props.slug,
        uploads: props.uploads,
        options: {
            only: props.options.only,
            key: props.options.key,
            onSuccess: () => {
                props.onOpenChange(false);
                props.options.onSuccess?.();
            },
        },
        parentInput: input,
        onInvalid: store.setErrors,
        open: stackedOpen.value,
        onOpenChange: (next: boolean) => (stackedOpen.value = next),
        finalFocus: () => (trigger.isConnected ? trigger : null),
        onClosed: () => (stacked.value = null),
    };
});

// The modal's file fields upload for the action of its owner, on the record that it runs on.
function uploadTarget(
    owner: import('@/lib/use-action-runner').UploadOwner,
    action: string,
    key: string | undefined,
): UploadTarget {
    if ('page' in owner) return { page: owner.page, action };
    return { resource: owner.resource, action, ...(key !== undefined && { record: key }) };
}

function filled(components: Component[], fill: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(
        shownFields(components, 'create').map((field) => [
            field.name,
            field.name in fill ? fill[field.name] : field.default,
        ]),
    );
}
</script>

<template>
    <form class="contents" novalidate @submit.prevent="submitForm">
        <FieldGroup :class="className">
            <RenderHook hook="actionModalContentBefore" />
            <InfolistRenderer
                v-if="action.modalContent && loaded.modal?.content"
                :infolist="action.modalContent"
                :record="loaded.modal.content.values"
                :entry-urls="loaded.modal.content.urls"
            />
            <FormRenderer
                :store="store"
                :resource-url="resourceUrl"
                :options-url="url"
                :option-labels="loaded.modal?.optionLabels"
                :columns="{}"
                :files="target"
            />
            <RenderHook hook="actionModalContentAfter" />
        </FieldGroup>
        <component :is="footer(buttons)" v-if="!wizard" />
    </form>
    <ActionModal v-if="stackedProps" v-bind="stackedProps" />
</template>
