<script setup lang="ts">
import { modalWidth, recordTitle, type RecordView as View } from '@halogenhq/core';
import { LoaderCircleIcon } from '@lucide/vue';
import { computed } from 'vue';
import { DIALOG_BODY } from '@/components/patterns/responsive-dialog.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import RecordView from '@/components/record-view.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// Without it, the record is still loading.
const { view, open, finalFocus, onClosed } = defineProps<{
    view?: View;
    open: boolean;
    // Where the focus returns when the modal closes, or `null` for UI SDK's own return.
    finalFocus?: () => HTMLElement | null;
    // Runs once the modal has closed and its animation has ended.
    onClosed: () => void;
}>();

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const t = useTranslator();
const width = computed(() => cn('responsive-dialog modal @container', modalWidth(null, '2xl')));
const title = computed(() =>
    view ? t('resources.pages.view.title', { title: recordTitle(view.resource, view.record) }) : undefined,
);
</script>

<!-- A dialog from `sm` up and a bottom sheet below it. The record's page holds every entry in a card, and the modal
     holds them itself. -->
<template>
    <ResponsiveDialog
        :open
        @update:open="(next) => emit('update:open', next)"
        @open-change-complete="(next: boolean) => !next && onClosed()"
    >
        <DialogContent initial-focus="content" :class="width" :final-focus="finalFocus">
            <DialogHeader v-if="!view || !title">
                <DialogTitle class="flex items-center gap-2">
                    <LoaderCircleIcon class="animate-spin" />
                    {{ t('resources.pages.view.breadcrumb') }}
                </DialogTitle>
            </DialogHeader>
            <template v-else>
                <DialogHeader class="pe-8">
                    <DialogTitle>{{ title }}</DialogTitle>
                </DialogHeader>
                <div class="overscroll-contain" :class="DIALOG_BODY">
                    <RecordView v-bind="view" :fills-page="false" />
                </div>
            </template>
        </DialogContent>
    </ResponsiveDialog>
</template>
