<script setup lang="ts">
import { colorClass, modalWidth, shownFields } from '@halogenhq/core';
import { computed, h, ref, useTemplateRef } from 'vue';
import { usePage } from '@inertiajs/vue3';
import ActionForm from '@/components/actions/action-form.vue';
import { alignmentOf, ModalIcon, modalText } from '@/components/actions/action-modal-header';
import type { ModalProps } from '@/components/actions/action-modal';
import DiscardDialog from '@/components/actions/discard-dialog.vue';
import { DIALOG_BODY, SHEET_BODY } from '@/components/patterns/responsive-dialog.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import Sheet from '@/components/ui/sheet/sheet.vue';
import SheetContent from '@/components/ui/sheet/sheet-content.vue';
import SheetDescription from '@/components/ui/sheet/sheet-description.vue';
import SheetFooter from '@/components/ui/sheet/sheet-footer.vue';
import SheetHeader from '@/components/ui/sheet/sheet-header.vue';
import SheetTitle from '@/components/ui/sheet/sheet-title.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogFooter from '@/components/ui/dialog/dialog-footer.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import { useIsBelow } from '@/lib/use-breakpoint';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The focus starts on the heading, so that the user reads what the modal is for before its first field, unless a field
// asks for it; a modal without a field to fill confirms as a confirmation does.
const props = defineProps<ModalProps>();

const t = useTranslator();
// The page asks before an unsaved form's modal closes, where the panel has the alerts on.
const alerts = computed(
    () => (usePage().props.panel as { unsavedChangesAlerts?: boolean } | undefined)?.unsavedChangesAlerts ?? false,
);
const narrow = useIsBelow('sm');
const asking = ref(false);
const text = computed(() => modalText(props.action, props.options, t, props.loaded.modal));
const alignment = computed(() => alignmentOf(props.action));

const fields = shownFields(props.action.schema ?? [], 'create');
const autofocus = fields.find((field) => field.autofocus)?.name;
// A modal without a field to fill confirms: its button takes the focus once the form shows (ActionForm's `onShown`).
const confirms = computed(() => fields.length === 0 && props.action.color !== 'danger');
// The heading, and the form's submit button, which ActionForm hands back through the box it fills; a template ref on
// a component holds the component, whose element is what the focus asks for.
const headingBox: { el: HTMLElement | null } = { el: null };
const submitBox: { el: HTMLButtonElement | null } = { el: null };
const initialFocus = () =>
    (autofocus ? document.getElementById(autofocus) : null) ?? (confirms.value ? submitBox.el : null) ?? headingBox.el;

const close = (next: boolean) => {
    if (!next && alerts.value && form.value?.store.getSnapshot().isDirty) {
        asking.value = true;
    } else {
        onOpenChange(next);
    }
};
const { onOpenChange, finalFocus, onClosed } = props;
const form = useTemplateRef<{ store: { getSnapshot: () => { isDirty: boolean } } } | null>('form');

// A modal that loads the record opens on its heading, and moves to its button once the button shows.
const focusLoaded = () => {
    if (confirms.value && document.activeElement === headingBox.el) submitBox.el?.focus();
};
const rtl = document.documentElement.dir === 'rtl';
const side = (props.action.slideOverPosition === 'start') !== rtl ? 'left' : 'right';

const footer = (buttons: unknown) => h(DialogFooter, null, () => buttons);
const sheetFooter = (buttons: unknown) => h(SheetFooter, null, () => buttons);
</script>

<template>
    <!-- A slide-over keeps its sheet's side to the writing's start, wherever the document's direction runs. -->
    <Sheet v-if="action.slideOver" :open="open" @update:open="(next) => close(next)">
        <SheetContent
            data-halogen-modal=""
            :side="side"
            :class="cn('@container', modalWidth(action.modalWidth, 'md'))"
            :initial-focus="initialFocus"
            :final-focus="finalFocus"
        >
            <SheetHeader :class="cn('pe-12', alignment.header)">
                <SheetTitle
                    :ref="(el) => (headingBox.el = (el as { $el?: HTMLElement } | null)?.$el ?? null)"
                    tabindex="-1"
                    class="leading-snug outline-none"
                >
                    <component :is="ModalIcon(action)" v-if="ModalIcon(action)" />
                    {{ text.heading }}
                </SheetTitle>
                <SheetDescription v-if="text.description">{{ text.description }}</SheetDescription>
            </SheetHeader>
            <ActionForm
                ref="form"
                v-bind="{ ...props, open }"
                :submit="text.submit"
                :on-shown="focusLoaded"
                :class-name="SHEET_BODY"
                :footer="sheetFooter"
                stacks
                :close="close"
                :submit-box="submitBox"
            />
        </SheetContent>
    </Sheet>
    <ResponsiveDialog v-else :open="open" @update:open="(next) => close(next)">
        <DialogContent
            data-halogen-modal=""
            :class="cn('@container', modalWidth(action.modalWidth, '2xl'))"
            :data-body-scrolls="action.stickyModalHeader || action.stickyModalFooter ? '' : undefined"
            :initial-focus="initialFocus"
            :final-focus="finalFocus"
        >
            <DialogHeader :class="cn('pe-8', alignment.header)">
                <DialogTitle
                    :ref="(el) => (headingBox.el = (el as { $el?: HTMLElement } | null)?.$el ?? null)"
                    tabindex="-1"
                    class="leading-snug outline-none"
                >
                    <component :is="ModalIcon(action)" v-if="ModalIcon(action)" />
                    {{ text.heading }}
                </DialogTitle>
                <DialogDescription v-if="text.description">{{ text.description }}</DialogDescription>
            </DialogHeader>
            <ActionForm
                ref="form"
                v-bind="{ ...props, open }"
                :submit="text.submit"
                :on-shown="focusLoaded"
                :class-name="action.stickyModalHeader || action.stickyModalFooter ? DIALOG_BODY : ''"
                :footer="footer"
                :stacks="narrow"
                :close="close"
                :submit-box="submitBox"
            />
        </DialogContent>
    </ResponsiveDialog>
    <DiscardDialog :open="asking" @keep="asking = false" @discard="((asking = false), onOpenChange(false))" />
</template>
