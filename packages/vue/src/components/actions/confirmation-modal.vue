<script setup lang="ts">
import { colorClass, modalWidth } from '@halogenhq/core';
import { postRun } from '@halogenhq/core/action-run';
import { computed, ref, useTemplateRef } from 'vue';
import { succeeded, type ModalProps } from '@/components/actions/action-modal';
import { alignmentOf, ModalIcon, modalText, optimistically } from '@/components/actions/action-modal-header';
import { controlSurface } from '@/components/fields/control-state';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import AlertDialogAction from '@/components/patterns/alert-dialog-action.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';

// The focus starts on the heading of a danger action, so that Enter never deletes what the user hasn't read yet. It
// stays a centred card on a phone, where a form's modal is a sheet: UI SDK's alert dialog never presents as one.
const props = defineProps<ModalProps>();

const t = useTranslator();
const processing = ref(false);
const heading = useTemplateRef<HTMLHeadingElement>('heading');
const submit = useTemplateRef<HTMLButtonElement>('submit');
const text = computed(() => modalText(props.action, props.options, t, props.loaded.modal));
const alignment = computed(() => alignmentOf(props.action));
const danger = computed(() => props.action.color === 'danger');
// A template ref on a component holds the component; its element is what UI SDK's focus asks for.
const elementOf = (part: { $el?: HTMLElement } | HTMLElement | null) =>
    ((part as { $el?: HTMLElement } | null)?.$el ?? (part as HTMLElement | null)) ?? null;
const focus = () => (danger.value ? elementOf(heading.value) : elementOf(submit.value));
// Drawn afresh on each render; null when the action warns with no icon of its own.
const icon = () => ModalIcon(props.action);
const run = () =>
    props.options.optimistic
        ? optimistically(props, t)
        : postRun(
              props.url,
              { slug: props.slug, t, notify: toast },
              { ...props.options, onSuccess: () => succeeded(props) },
              (value) => (processing.value = value),
          );
</script>

<template>
    <AlertDialog
        :open="open"
        @update:open="(next: boolean) => !processing && onOpenChange(next)"
        @open-change-complete="(next: boolean) => !next && onClosed()"
    >
        <AlertDialogContent
            data-halogen-modal=""
            :class="cn('modal', modalWidth(action.modalWidth, 'md'))"
            :initial-focus="focus"
            :final-focus="finalFocus"
        >
            <AlertDialogHeader :class="alignment.header">
                <AlertDialogTitle ref="heading" tabindex="-1" class="leading-snug outline-none">
                    <component :is="icon()" v-if="icon()" />
                    {{ text.heading }}
                </AlertDialogTitle>
                <AlertDialogDescription>{{
                    text.description ?? t('actions.modal.confirmation')
                }}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter :class="alignment.footer">
                <AlertDialogCancel :disabled="processing" :class="cn('h-control', controlSurface)">
                    {{ t('actions.cancel') }}
                </AlertDialogCancel>
                <AlertDialogAction
                    ref="submit"
                    :pending="processing || loaded.loading"
                    :class="cn('h-control', colorClass(action.color ?? 'primary', 'solid'))"
                    :disabled="processing || loaded.loading"
                    :aria-busy="processing || loaded.loading || undefined"
                    @click="run"
                >
                    {{ text.submit }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
