<script setup lang="ts">
import type { FormValues } from '@halogenhq/core';
import { hasForm } from '@halogenhq/core/action-run';
import { router } from '@inertiajs/vue3';
import { watch } from 'vue';
import ConfirmationModal from '@/components/actions/confirmation-modal.vue';
import FormModal from '@/components/actions/form-modal.vue';
import { succeeded, type ModalProps } from '@/components/actions/action-modal';
import type { UploadOwner } from '@/lib/use-action-runner';
import { useActionModal } from '@/lib/use-action-modal';
import Suspense from '@/components/suspense.vue';

const props = defineProps<{
    action: ModalProps['action'];
    url: string;
    name: string;
    resourceUrl: string;
    slug: string;
    uploads?: UploadOwner;
    options: ModalProps['options'];
    open: boolean;
    onOpenChange: ModalProps['onOpenChange'];
    finalFocus: ModalProps['finalFocus'];
    onClosed: ModalProps['onClosed'];
    parentInput?: FormValues;
    onInvalid?: (errors: Record<string, string>) => void;
}>();

// A modal that depends on its record, or that a deep link opens, reads its record from the `action-modal` endpoint,
// which the server authorizes as the run. The read starts as the modal opens, beside the modal's code rather than
// after it.
const loaded = useActionModal(() => ({
    loads: props.action.recordModal === true || props.options.authorize === true,
    resourceUrl: props.resourceUrl,
    action: props.name,
    key: props.options.key,
    open: props.open,
    parentInput: props.parentInput,
    onFailed: () => props.onOpenChange(false),
    onInvalid: props.onInvalid,
}));

// A download action's run sends the browser to its file, which it saves while the page stays: the run is done.
watch(
    () => props.open,
    (open, _, onCleanup) => {
        if (!open) return;
        const off = router.on('location', () => {
            off();
            succeeded(props);
        });
        onCleanup(off);
    },
);
</script>

<template>
    <Suspense>
        <FormModal
            v-if="hasForm(action)"
            :action="action"
            :url="url"
            :name="name"
            :resource-url="resourceUrl"
            :slug="slug"
            :uploads="uploads"
            :options="options"
            :open="open && !(options.authorize && loaded.loading)"
            :on-open-change="onOpenChange"
            :final-focus="finalFocus"
            :on-closed="onClosed"
            :loaded="loaded"
        />
        <ConfirmationModal
            v-else
            :action="action"
            :url="url"
            :name="name"
            :resource-url="resourceUrl"
            :slug="slug"
            :uploads="uploads"
            :options="options"
            :open="open && !(options.authorize && loaded.loading)"
            :on-open-change="onOpenChange"
            :final-focus="finalFocus"
            :on-closed="onClosed"
            :loaded="loaded"
        />
    </Suspense>
</template>
