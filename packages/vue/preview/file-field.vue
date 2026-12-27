<script lang="ts">
import type { HttpClient } from '@inertiajs/core';
</script>

<script setup lang="ts">
import { http } from '@inertiajs/vue3';
import { onMounted, ref } from 'vue';
import type { FileUpload } from '@halogenhq/core';
import FileUploadField from '@/components/fields/file-upload.vue';

// The uploads endpoint answers with a token, as the panel's would; every other visit the harness refuses anyway.
const count = { sent: 0 };
const answer: HttpClient['request'] = async ({ url, method }) => {
    if (String(url).includes('/uploads') && method === 'post') {
        count.sent += 1;
        return {
            status: 200,
            headers: {} as Record<string, string>,
            data: JSON.stringify({ token: `tok-${count.sent}` }),
        };
    }
    return { status: 204, headers: {} as Record<string, string>, data: '' };
};
onMounted(() => http.setClient({ request: answer }));

const component = {
    component: 'FileUpload',
    name: 'photos',
    label: 'Photos',
    multiple: true,
    image: true,
    reorderable: true,
    reorderableWithButtons: true,
    maxFiles: 3,
    maxSize: 4096,
} as unknown as FileUpload;

const lastChange = ref<unknown>(null);
const collect = (next: unknown) => {
    lastChange.value = next;
};
</script>

<template>
    <div data-halogen-file-field="" class="max-w-xl rounded-lg border p-3">
        <p class="mb-2 text-sm text-muted-foreground">The file field: drop, upload, preview, reorder, remove</p>
        <FileUploadField
            :component
            :value="lastChange"
            :change="collect"
            id="fixture-photos"
            :disabled="false"
            :target="{ resource: 'posts' }"
            :track-upload="() => () => undefined"
        />
        <p data-halogen-file-value="" class="mt-2 text-xs text-muted-foreground">
            value: {{ JSON.stringify(lastChange) }}
        </p>
    </div>
</template>
