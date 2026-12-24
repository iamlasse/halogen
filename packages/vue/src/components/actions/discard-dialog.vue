<script setup lang="ts">
import AlertDialogAction from '@/components/patterns/alert-dialog-action.vue';
import AlertDialogCancel from '@/components/ui/alert-dialog/alert-dialog-cancel.vue';
import AlertDialogContent from '@/components/ui/alert-dialog/alert-dialog-content.vue';
import AlertDialog from '@/components/ui/alert-dialog/alert-dialog.vue';
import AlertDialogDescription from '@/components/ui/alert-dialog/alert-dialog-description.vue';
import AlertDialogFooter from '@/components/ui/alert-dialog/alert-dialog-footer.vue';
import AlertDialogHeader from '@/components/ui/alert-dialog/alert-dialog-header.vue';
import AlertDialogTitle from '@/components/ui/alert-dialog/alert-dialog-title.vue';
import { useTranslator } from '@/lib/i18n';

// Asks before a modal closes, or a visit leaves the page, with the changes of a form.
const { open } = defineProps<{
    open: boolean;
}>();

const emit = defineEmits<{ keep: []; discard: [] }>();

const t = useTranslator();
</script>

<template>
    <AlertDialog :open @update:open="(next: boolean) => !next && emit('keep')">
        <AlertDialogContent data-halogen-modal="" class="modal">
            <AlertDialogHeader>
                <AlertDialogTitle>{{ t('actions.modal.unsaved.heading') }}</AlertDialogTitle>
                <AlertDialogDescription>{{ t('actions.modal.unsaved.description') }}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>{{ t('actions.modal.unsaved.keep') }}</AlertDialogCancel>
                <AlertDialogAction variant="danger" @click="emit('discard')">
                    {{ t('actions.modal.unsaved.discard') }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
