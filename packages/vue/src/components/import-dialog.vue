<script setup lang="ts">
import { colorClass, resourceCacheTag, type Importer } from '@halogenhq/core';
import { guessHeader, IMPORT_HEADER_BYTES, importHeaders, importMapping, isWorkbook } from '@halogenhq/core/import';
import { router } from '@inertiajs/vue3';
import { DownloadIcon, LoaderCircleIcon } from '@lucide/vue';
import { ref, useId } from 'vue';
import { controlSurface, fieldSurface } from '@/components/fields/control-state';
import FileDropZone from '@/components/fields/file-drop-zone.vue';
import DescriptionList from '@/components/patterns/description-list.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import Button from '@/components/ui/button.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogFooter from '@/components/ui/dialog/dialog-footer.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Field from '@/components/ui/field/field.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import FieldLegend from '@/components/ui/field/field-legend.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import Select from '@/components/ui/select/select.vue';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

const { importer, url, slug, label, open } = defineProps<{
    importer: Importer;
    // The import's example file is under it too.
    url: string;
    // Under which the options' fields find what they show.
    resourceUrl: string;
    // An import invalidates the resource's cached pages.
    slug: string;
    // Plural, for the heading.
    label: string;
    open: boolean;
}>();

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

// CSV files and Excel workbooks.
const ACCEPT = '.csv,.txt,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const t = useTranslator();
const locale = useFormattingLocale();
const id = useId();

const file = ref<File | null>(null);
const headers = ref<string[]>([]);
const picked = ref<Record<string, string>>({});
const errors = ref<Record<string, string>>({});
const processing = ref(false);

const close = (next: boolean) => !processing.value && emit('update:open', next);

// The dialog reads a CSV file's header row, and the server a workbook's, by the same rules. The server reads the file
// again and checks it before any row is written, then writes the rows over a queue batch.
const choose = async (chosen: File | null) => {
    file.value = chosen;
    errors.value = {};
    picked.value = {};
    const isCsv = chosen && !isWorkbook(chosen.name);
    const start = isCsv ? new Uint8Array(await chosen.slice(0, IMPORT_HEADER_BYTES).arrayBuffer()) : undefined;
    headers.value = start ? importHeaders(start, importer) : [];
};

const submit = () =>
    router.post(
        url,
        {
            file: file.value,
            mapping: importMapping(importer, headers.value, picked.value),
        },
        {
            forceFormData: true,
            preserveScroll: true,
            invalidateCacheTags: [resourceCacheTag(slug)],
            onStart: () => (processing.value = true),
            onFinish: () => (processing.value = false),
            onError: (failed) => (errors.value = failed),
            onSuccess: () => {
                emit('update:open', false);
                file.value = null;
                headers.value = [];
                picked.value = {};
            },
        },
    );

const skip = t('imports.dialog.skip');
const items = [{ value: '', label: skip }, ...headers.value.map((header) => ({ value: header, label: header }))];
const workbook = file.value !== null && isWorkbook(file.value.name);
// Without a header row to pick from, a column's missing header is an error of the file.
const fileErrors = [
    errors.value.file,
    ...(headers.value.length > 0
        ? []
        : importer.columns.map((column) => errors.value[`mapping.${column.name}`]).filter(Boolean)),
].filter(Boolean) as string[];
</script>

<template>
    <!--
        shortcut: an importer's options form renders nothing until the transfer-options chunk lands; an importer with
        options submits without them — upgrade when the form chunk opens the dialog's store.
    -->
    <ResponsiveDialog :open="open" @update:open="close">
        <DialogContent class="responsive-dialog modal sm:max-w-lg!">
            <DialogHeader>
                <DialogTitle>{{ t('imports.dialog.heading', { label }) }}</DialogTitle>
                <DialogDescription>
                    {{
                        t('imports.dialog.description', {
                            max: new Intl.NumberFormat(locale).format(importer.maxRows),
                        })
                    }}
                </DialogDescription>
            </DialogHeader>
            <FieldGroup>
                <Field :data-invalid="fileErrors.length > 0 || undefined">
                    <FieldLabel :for="`${id}-file`">{{ t('imports.dialog.file') }}</FieldLabel>
                    <FileDropZone
                        :id="`${id}-file`"
                        :multiple="false"
                        :accept="ACCEPT"
                        :room="1"
                        :replacing="file !== null"
                        :invalid="fileErrors.length > 0"
                        :aria-described-by="`${id}-file-hint`"
                        @files="(files) => void choose(files[0] ?? null)"
                    >
                        <span v-if="file" class="min-w-0 truncate font-medium text-foreground">{{ file.name }}</span>
                    </FileDropZone>
                    <FieldDescription :id="`${id}-file-hint`">
                        {{ workbook ? t('imports.dialog.workbook') : t('imports.dropzone.hint') }}
                    </FieldDescription>
                    <FieldError :errors="fileErrors.map((message) => ({ message }))" />
                </Field>
                <FieldSet v-if="headers.length === 0">
                    <FieldLegend variant="label">{{ t('imports.columns.expected') }}</FieldLegend>
                    <DescriptionList
                        :items="
                            importer.columns.map((column) => ({
                                key: column.name,
                                label: column.label,
                                value: [
                                    t(column.requiredMapping ? 'imports.columns.required' : 'imports.columns.optional'),
                                    column.example ? t('imports.columns.example', { example: column.example }) : null,
                                ]
                                    .filter(Boolean)
                                    .join(' · '),
                            }))
                        "
                    />
                </FieldSet>
                <FieldSet v-if="headers.length > 0">
                    <FieldLegend variant="label">{{ t('imports.dialog.columns') }}</FieldLegend>
                    <Field
                        v-for="column in importer.columns"
                        :key="column.name"
                        orientation="horizontal"
                        :data-invalid="!!errors[`mapping.${column.name}`] || undefined"
                    >
                        <!--
                            Half the row each, so that the selects line up whatever their labels. The horizontal field
                            grows its label from its content, which flex-1! outranks.
                        -->
                        <FieldLabel :for="`${id}-${column.name}`" class="min-w-0 flex-1! font-normal wrap-break-word">
                            {{ column.label }}
                            <span v-if="column.requiredMapping" aria-hidden class="text-destructive">*</span>
                        </FieldLabel>
                        <div class="flex min-w-0 flex-1 flex-col gap-1">
                            <Select
                                :items="items as never"
                                :value="(picked[column.name] ?? guessHeader(column, headers) ?? '') as never"
                                @update:value="(value) => (picked[column.name] = (value as string | null) ?? '')"
                            >
                                <SelectTrigger
                                    :id="`${id}-${column.name}`"
                                    :aria-invalid="!!errors[`mapping.${column.name}`] || undefined"
                                    :class="cn('w-full', fieldSurface)"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem v-for="item in items" :key="item.value" :value="item.value">
                                        {{ item.label }}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <FieldError>{{ errors[`mapping.${column.name}`] }}</FieldError>
                        </div>
                    </Field>
                </FieldSet>
            </FieldGroup>
            <DialogFooter>
                <Button variant="ghost" class="sm:me-auto">
                    <template #render="{ props, children }">
                        <a v-bind="props" :href="`${url}/example`" download>
                            <component :is="children" />
                        </a>
                    </template>
                    <DownloadIcon aria-hidden="true" />
                    {{ t('imports.dialog.example') }}
                </Button>
                <Button
                    variant="outline"
                    :class="cn('h-control', controlSurface)"
                    :disabled="processing"
                    @click="emit('update:open', false)"
                >
                    {{ t('actions.cancel') }}
                </Button>
                <Button
                    :class="cn('h-control', colorClass('primary', 'solid'))"
                    :disabled="!file || processing"
                    :aria-busy="processing || undefined"
                    @click="submit"
                >
                    <LoaderCircleIcon v-if="processing" class="animate-spin" />
                    {{ t('imports.dialog.submit') }}
                </Button>
            </DialogFooter>
        </DialogContent>
    </ResponsiveDialog>
</template>
