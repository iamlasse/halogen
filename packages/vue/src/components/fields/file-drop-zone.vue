<script setup lang="ts">
import { FileInput, FileInputDropzone, FileInputTrigger, type FileRejection } from '@ui-sdk/vue/file-input';
import { UploadIcon } from '@lucide/vue';
import { ref } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The browse button's, which the field's label names, so a press on the label opens the picker.
const {
    id,
    multiple,
    accept,
    room,
    replacing = false,
    invalid = false,
    ariaDescribedBy,
    pastes = true,
} = defineProps<{
    id: string;
    multiple: boolean;
    // The types that the field takes (see `accepted`).
    accept?: string;
    // How many more files the field takes: File Input takes the first ones and refuses the rest.
    room: number;
    // A smaller zone says so with its own button.
    replacing?: boolean;
    invalid?: boolean;
    ariaDescribedBy?: string;
    // A file pasted while the focus is in the zone counts as dropped.
    pastes?: boolean;
}>();

const emit = defineEmits<{
    // The files that File Input accepted.
    files: [files: File[]];
    blur: [];
}>();

const t = useTranslator();
const refused = ref<FileRejection[]>([]);

// File Input holds no file of its own: the field keeps tokens, so each accepted file goes up at once.
const NO_FILES: File[] = [];

const dropzone =
    'rounded-lg border border-dashed text-sm text-muted-foreground data-dragging:border-primary data-dragging:bg-primary/5 data-drag-reject:border-destructive data-drag-reject:bg-destructive/5';
</script>

<template>
    <FileInput
        :value="NO_FILES"
        :multiple="multiple"
        :accept="accept"
        :max-files="room"
        :announcement="
            ({ added }) => (added.length > 0 ? t('forms.fields.file_upload.added', { count: added.length }) : null)
        "
        class="flex flex-col gap-1"
        @value-change="
            (_, details) => {
                if (details.reason === 'paste' && !pastes) return;
                refused = [];
                emit('files', details.added);
            }
        "
        @reject="(rejections) => (refused = rejections)"
    >
        <FileInputDropzone
            :class="
                cn(
                    dropzone,
                    replacing
                        ? 'flex flex-wrap items-center gap-2 p-2'
                        : 'flex flex-col items-center gap-1 p-6 text-center',
                    invalid && 'border-destructive',
                )
            "
        >
            <template v-if="replacing">
                <FileInputTrigger
                    :id="id"
                    :aria-invalid="invalid"
                    :aria-describedby="ariaDescribedBy"
                    @blur="emit('blur')"
                >
                    <template #render="{ props, children }">
                        <Button
                            v-bind="props"
                            type="button"
                            variant="outline"
                            size="sm"
                            :class="cn('h-control-sm', controlSurface)"
                        >
                            <component :is="children" />
                        </Button>
                    </template>
                    {{ t('forms.fields.file_upload.replace') }}
                </FileInputTrigger>
                <span>{{ t('forms.fields.file_upload.drop_replace') }}</span>
            </template>
            <template v-else>
                <UploadIcon aria-hidden="true" class="size-5" />
                <p>
                    {{ t(multiple ? 'forms.fields.file_upload.drop_many' : 'forms.fields.file_upload.drop') }}
                    <FileInputTrigger
                        :id="id"
                        :aria-invalid="invalid"
                        :aria-describedby="ariaDescribedBy"
                        @blur="emit('blur')"
                    >
                        <template #render="{ props, children }">
                            <Button
                                v-bind="props"
                                type="button"
                                variant="link"
                                class="h-auto p-0 text-primary-text link-underline"
                            >
                                <component :is="children" />
                            </Button>
                        </template>
                        {{ t('forms.fields.file_upload.browse') }}
                    </FileInputTrigger>
                </p>
            </template>
            <slot />
        </FileInputDropzone>
        <ul v-if="refused.length > 0" role="alert" class="flex flex-col gap-0.5 text-sm text-destructive">
            <li v-for="{ file, reasons } in refused" :key="`${file.name}:${file.size}:${file.lastModified}`">
                {{
                    t(
                        reasons.includes('file-type')
                            ? 'forms.fields.file_upload.wrong_type'
                            : 'forms.fields.file_upload.too_many',
                        { label: file.name },
                    )
                }}
            </li>
        </ul>
    </FileInput>
</template>
