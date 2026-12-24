<script setup lang="ts">
import type { RecordView } from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { computed, watch } from 'vue';
import RecordViewModal from '@/components/actions/record-view-modal.vue';
import { useJson } from '@/lib/http';

export type ViewModalProps = {
    // The URL of the record's resource, under which the record's `record-view` answers what the modal shows.
    resourceUrl: string;
    recordKey: string;
    open: boolean;
    // Where the focus returns when the modal closes, or `null` for UI SDK's own return.
    finalFocus?: () => HTMLElement | null;
    // Runs once the modal has closed and its animation has ended.
    onClosed: () => void;
};

// The record's View page in a modal, for a `ViewAction` that opens in one or a row that previews its record: the
// record's `record-view` endpoint answers its infolist with every lazy section's entries, or its form read-only,
// under the policy's `view`. The read starts as the modal opens, beside the modal's code rather than after it. When
// it doesn't answer, the user goes to the page instead.
const { resourceUrl, recordKey, open, finalFocus, onClosed } = defineProps<ViewModalProps>();

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const url = computed(() => `${resourceUrl}/${encodeURIComponent(recordKey)}`);
const { data: view, error } = useJson<RecordView>(() => `${url.value}/record-view`);

watch(error, (failed) => {
    if (failed !== undefined) router.visit(url.value);
});
</script>

<template>
    <RecordViewModal
        :view
        :open
        :final-focus="finalFocus"
        :on-closed="onClosed"
        @update:open="(next) => emit('update:open', next)"
    />
</template>
