<script setup lang="ts">
import { errorId, formatKilobytes, type FileUpload, type UploadTarget } from '@halogenhq/core';
import { createUploadQueue, storedFileName, uploadError, uploadFile } from '@halogenhq/core/upload';
import { prepareImage } from '@halogenhq/core/image';
import type { FormDataConvertible } from '@inertiajs/core';
import { ArrowDownIcon, ArrowUpIcon, UserIcon, XIcon } from '@lucide/vue';
import { computed, Fragment, h, ref, useId, type VNode } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import FileDropZone from '@/components/fields/file-drop-zone.vue';
import { accepted } from '@/components/fields/file-drop-zone';
import FileItem from '@/components/fields/file-item.vue';
import PendingItem from '@/components/fields/pending-item.vue';
import ProgressBar from '@/components/patterns/progress-bar.vue';
import SortableHandle from '@/components/fields/sortable-handle.vue';
import SortableInstructions from '@/components/fields/sortable-instructions.vue';
import SortableList from '@/components/fields/sortable-list.vue';
import Button from '@/components/ui/button.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';

const {
    component,
    value,
    change,
    blur,
    id,
    ariaDescribedBy,
    error,
    disabled,
    // The uploads' tokens bind to it. Without it, the field uploads nothing.
    target,
    // The field's name, or in a repeater's items, as `speakers.photo`.
    path,
    // The record's files, by path: the URLs that show them and those that download them.
    urls,
    downloadUrls,
    // The value of the field that `fileNamesField` names: the names that the stored files had, by path.
    names,
    // The form doesn't save until the returned function ends the upload.
    trackUpload,
} = defineProps<{
    component: FileUpload;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
    target?: UploadTarget;
    path?: string;
    urls?: Record<string, string>;
    downloadUrls?: Record<string, string>;
    names?: unknown;
    trackUpload?: () => () => void;
}>();

// An image's preview is of the file itself. By token, they outlive the field, as a tab or a step that hides it
// unmounts it.
const uploaded = new Map<string, { name: string; preview?: string }>();

// A file that uploads, or failed to.
type Pending = { key: number; name: string; progress: number; error?: string; controller: AbortController };

let nextKey = 0;

const { name, readOnly, multiple, reorderable, image, avatar, acceptedFileTypes, minSize, maxSize, maxFiles } =
    component;
const panel = usePanel();
const t = useTranslator();
const locale = useFormattingLocale();
const queue = createUploadQueue(component.maxParallelUploads ?? Infinity);
const pending = ref<Pending[]>([]);
const values = computed(() => toValues(value));
const locked = computed(() => disabled || !!readOnly || !target);
const removable = computed(() => !locked.value && !component.withoutDeleting);
const previews = computed(() => !!image && !component.withoutPreviews);
const coming = computed(() => pending.value.filter((file) => !file.error).length);
// A single file that the field holds is replaced by the next, which the zone takes while none is on its way.
const room = computed(() =>
    multiple ? (maxFiles ?? Infinity) - values.value.length - coming.value : 1 - coming.value,
);
const replacing = computed(() => !multiple && values.value.length > 0);
const layout = computed(() => (avatar ? 'avatar' : (component.panelLayout ?? 'list')));
const sortable = computed(() => !locked.value && !!reorderable && !!multiple);
const instructions = useId();

const items = computed(() =>
    values.value.map((item) => ({
        value: item,
        label: uploaded.get(item)?.name ?? storedFileName(names, item) ?? fileName(item),
        preview: previews.value ? (uploaded.get(item)?.preview ?? urls?.[item]) : undefined,
        url: urls?.[item],
        downloadUrl: downloadUrls?.[item],
    })),
);

const write = (next: string[]) => change((multiple ? next : (next[0] ?? null)) as FormDataConvertible);
const update = (key: number, change: Partial<Pending>) =>
    (pending.value = pending.value.map((file) => (file.key === key ? { ...file, ...change } : file)));
const dismiss = (key: number) => (pending.value = pending.value.filter((file) => file.key !== key));

// Each file uploads on its own to `{panel}/uploads` for `target`, and the field's value takes the token that it
// answers. An image goes through `prepareImage` first.
const upload = async (file: File) => {
    if (!target) return;
    const key = nextKey++;
    const controller = new AbortController();
    // A single file takes the place of one that the field refused too.
    const kept = (files: Pending[]) => (multiple ? files : files.filter((other) => !other.error));
    pending.value = [...kept(pending.value), { key, name: file.name, progress: 0, controller }];
    const end = trackUpload?.();
    try {
        const prepared = await prepareImage(file, component);
        const problem = sizeProblem(prepared, minSize, maxSize);
        if (problem) {
            update(key, { error: t(problem.message, { size: formatKilobytes(problem.size, locale.value) }) });
            return;
        }
        const token = await queue(() =>
            uploadFile({
                panelPath: panel.value.path,
                target,
                field: path ?? name,
                file: prepared,
                signal: controller.signal,
                onProgress: (progress: number) => update(key, { progress }),
            }),
        );
        const preview = prepared.type.startsWith('image/') ? URL.createObjectURL(prepared) : undefined;
        uploaded.set(token, { name: file.name, preview });
        dismiss(key);
        // The latest value, which an upload that ends after another writes on.
        const latest = toValues(value);
        if (!multiple) write([token]);
        else write(component.appendFiles ? [...latest, token] : [token, ...latest]);
    } catch (failure) {
        if (!controller.signal.aborted) {
            update(key, { error: uploadError(failure) ?? t('forms.fields.file_upload.failed') });
        }
    } finally {
        end?.();
    }
};

const add = (files: File[]) => {
    for (const file of files) {
        // shortcut: an image that the field's editor would take uploads uncropped — the image editor waits for its
        // slice (the cropper's approval).
        void upload(file);
    }
};

const remove = (item: string) => {
    const preview = uploaded.get(item)?.preview;
    if (preview) URL.revokeObjectURL(preview);
    uploaded.delete(item);
    write(values.value.filter((candidate) => candidate !== item));
};

const move = (from: number, to: number) => {
    const next = [...values.value];
    next.splice(to, 0, ...next.splice(from, 1));
    write(next);
};

const { imageDimensions: bounds, imageAspectRatio: ratio } = component;
const hints = computed(() =>
    [
        maxSize != null &&
            t(multiple ? 'forms.fields.file_upload.max_size' : 'forms.fields.file_upload.max_size_one', {
                size: formatKilobytes(maxSize, locale.value),
            }),
        multiple && maxFiles != null && t('forms.fields.file_upload.max_files', { count: maxFiles }),
        ratio && t('forms.fields.file_upload.aspect_ratio', { ratio: `${ratio.width}:${ratio.height}` }),
        bounds?.minWidth != null && t('forms.fields.file_upload.min_width', { pixels: bounds.minWidth }),
        bounds?.maxWidth != null && t('forms.fields.file_upload.max_width', { pixels: bounds.maxWidth }),
        bounds?.minHeight != null && t('forms.fields.file_upload.min_height', { pixels: bounds.minHeight }),
        bounds?.maxHeight != null && t('forms.fields.file_upload.max_height', { pixels: bounds.maxHeight }),
    ].filter((hint): hint is string => !!hint),
);

// A row's own controls: the reorder's buttons when the field takes them, and the remove.
const rowActions = (index: number, label: string): VNode[] => {
    const nodes: VNode[] = [];
    if (sortable.value && component.reorderableWithButtons) {
        nodes.push(
            h(
                Button,
                {
                    type: 'button',
                    variant: 'ghost',
                    size: 'icon-sm',
                    disabled: index === 0,
                    'aria-label': t('forms.fields.file_upload.move_up', { label }),
                    onClick: () => move(index, index - 1),
                },
                { default: () => h(ArrowUpIcon, { 'aria-hidden': 'true' }) },
            ),
            h(
                Button,
                {
                    type: 'button',
                    variant: 'ghost',
                    size: 'icon-sm',
                    disabled: index === items.value.length - 1,
                    'aria-label': t('forms.fields.file_upload.move_down', { label }),
                    onClick: () => move(index, index + 1),
                },
                { default: () => h(ArrowDownIcon, { 'aria-hidden': 'true' }) },
            ),
        );
    }
    if (removable.value) {
        nodes.push(
            h(
                Button,
                {
                    type: 'button',
                    variant: 'ghost',
                    size: 'icon-sm',
                    'aria-label': t('forms.fields.file_upload.remove', { label }),
                    onClick: () => remove(values.value[index]!),
                },
                { default: () => h(XIcon, { 'aria-hidden': 'true' }) },
            ),
        );
    }
    return nodes;
};

// The list's rows: each stored file's item, and each upload's pending one.
const rows = (order: string[]): VNode[] => [
    ...order.flatMap((key): VNode[] => {
        const index = values.value.indexOf(key);
        const item = items.value[index];
        if (!item) return [];
        return [
            h(
                FileItem,
                { key: item.value, item, layout: layout.value, component },
                {
                    handle: () =>
                        sortable.value
                            ? [h(SortableHandle, { value: item.value, label: item.label, instructions })]
                            : [],
                    default: () => rowActions(index, item.label),
                },
            ),
        ];
    }),
    ...pending.value.map((file) =>
        h(
            PendingItem,
            { key: file.key, name: file.name, layout: layout.value },
            {
                default: () =>
                    file.error
                        ? [h('span', { role: 'alert', class: 'text-sm text-destructive' }, file.error)]
                        : [
                              h(ProgressBar, {
                                  value: file.progress,
                                  label: t('forms.fields.file_upload.uploading', { label: file.name }),
                              }),
                          ],
                action: () => [
                    h(
                        Button,
                        {
                            type: 'button',
                            variant: 'ghost',
                            size: 'icon-sm',
                            'aria-label': t('forms.fields.file_upload.remove', { label: file.name }),
                            onClick: () => {
                                file.controller.abort();
                                dismiss(file.key);
                            },
                        },
                        { default: () => h(XIcon, { 'aria-hidden': 'true' }) },
                    ),
                ],
            },
        ),
    ),
];

// A node is a record of what mounted, so the rows draw afresh on each render, in one fragment.
const draw = (order: string[]) => h(Fragment, null, rows(order));

const listed = computed(() => items.value.length > 0 || pending.value.length > 0);
const listClass = computed(() =>
    layout.value === 'grid' ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4' : 'flex flex-col gap-2',
);

function sizeProblem(file: File, minSize?: number | null, maxSize?: number | null) {
    if (maxSize != null && file.size > maxSize * 1024) {
        return { message: 'forms.fields.file_upload.too_large', size: maxSize } as const;
    }
    if (minSize != null && file.size < minSize * 1024) {
        return { message: 'forms.fields.file_upload.too_small', size: minSize } as const;
    }
    return undefined;
}

function toValues(value: unknown): string[] {
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
    return typeof value === 'string' && value !== '' ? [value] : [];
}

function fileName(path: string) {
    return path.slice(path.lastIndexOf('/') + 1);
}
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <div v-if="layout === 'avatar'" class="flex flex-wrap items-center gap-4">
            <span v-if="!listed" class="flex size-24 shrink-0 items-center justify-center rounded-full bg-muted">
                <UserIcon aria-hidden="true" class="size-8 text-muted-foreground" />
            </span>
            <SortableList
                v-else-if="sortable"
                :keys="values"
                orientation="vertical"
                :class="listClass"
                @reorder="write"
            >
                <template #render="{ props, children }">
                    <ul v-bind="props">
                        <component :is="children" />
                    </ul>
                </template>
                <template #default="{ order }">
                    <component :is="draw(order)" />
                </template>
            </SortableList>
            <ul v-else :class="listClass">
                <component :is="draw(values)" />
            </ul>
            <FileDropZone
                v-if="!locked && room > 0"
                :id
                :multiple="!!multiple"
                :accept="accepted(acceptedFileTypes ?? [], !!image)"
                :room
                :replacing
                :invalid="!!error"
                :aria-described-by="ariaDescribedBy"
                :pastes="!component.withoutPasting"
                :class="cn('flex-1')"
                @blur="blur?.()"
                @files="add"
            >
                <p v-for="hint in hints" :key="hint">{{ hint }}</p>
            </FileDropZone>
        </div>
        <template v-else>
            <SortableList
                v-if="listed && sortable"
                :keys="values"
                :orientation="layout === 'grid' ? 'grid' : 'vertical'"
                :class="listClass"
                @reorder="write"
            >
                <template #render="{ props, children }">
                    <ul v-bind="props">
                        <component :is="children" />
                    </ul>
                </template>
                <template #default="{ order }">
                    <component :is="draw(order)" />
                </template>
            </SortableList>
            <ul v-else-if="listed" :class="listClass">
                <component :is="draw(values)" />
            </ul>
            <FileDropZone
                v-if="!locked && room > 0"
                :id
                :multiple="!!multiple"
                :accept="accepted(acceptedFileTypes ?? [], !!image)"
                :room
                :replacing
                :invalid="!!error"
                :aria-described-by="ariaDescribedBy"
                :pastes="!component.withoutPasting"
                @blur="blur?.()"
                @files="add"
            >
                <p v-for="hint in hints" :key="hint">{{ hint }}</p>
            </FileDropZone>
        </template>
        <SortableInstructions v-if="sortable" :id="instructions" />
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
