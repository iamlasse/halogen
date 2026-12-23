<script setup lang="ts">
import { afterVisits } from '@halogenhq/core';
import { body } from '@/lib/body';
import { useTranslator } from '@/lib/i18n';
import AlertDialog from '@/components/ui/alert-dialog/alert-dialog.vue';
import AlertDialogAction from '@/components/patterns/alert-dialog-action.vue';
import AlertDialogCancel from '@/components/ui/alert-dialog/alert-dialog-cancel.vue';
import AlertDialogContent from '@/components/ui/alert-dialog/alert-dialog-content.vue';
import AlertDialogDescription from '@/components/ui/alert-dialog/alert-dialog-description.vue';
import AlertDialogFooter from '@/components/ui/alert-dialog/alert-dialog-footer.vue';
import AlertDialogHeader from '@/components/ui/alert-dialog/alert-dialog-header.vue';
import AlertDialogTitle from '@/components/ui/alert-dialog/alert-dialog-title.vue';

const {
    open,
    title,
    description,
    submit,
    danger = false,
} = defineProps<{
    open: boolean;
    title: string;
    description: string;
    submit: string;
    danger?: boolean;
}>();

const emit = defineEmits<{ close: []; confirm: [] }>();

const t = useTranslator();

// Runs after the visits in flight, which it would otherwise cancel.
const onConfirm = () => {
    void afterVisits().then(() => emit('confirm'));
    emit('close');
};
</script>

<template>
    <AlertDialog :open="open" :container="body" @update:open="(next) => !next && emit('close')">
        <AlertDialogContent data-halogen-modal="" class="modal">
            <AlertDialogHeader>
                <AlertDialogTitle>{{ title }}</AlertDialogTitle>
                <AlertDialogDescription>{{ description }}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>{{ t('actions.cancel') }}</AlertDialogCancel>
                <AlertDialogAction :variant="danger ? 'danger' : 'primary'" @click="onConfirm">
                    {{ submit }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
