<script setup lang="ts">
import { colorClass, type Exporter, type ExportFormat, type Records, type Resource } from '@halogenhq/core';
import { recordsTotal } from '@halogenhq/core/table';
import { router, usePage } from '@inertiajs/vue3';
import { LoaderCircleIcon } from '@lucide/vue';
import { computed, ref, useId } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import Checkbox from '@/components/ui/checkbox.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogFooter from '@/components/ui/dialog/dialog-footer.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import Field from '@/components/ui/field/field.vue';
import FieldContent from '@/components/ui/field/field-content.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import FieldLegend from '@/components/ui/field/field-legend.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import RadioGroup from '@/components/ui/radio-group/radio-group.vue';
import RadioGroupItem from '@/components/ui/radio-group/radio-group-item.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';

const { exporter, url, resourceUrl, label, keys, except, count, open } = defineProps<{
    exporter: Exporter;
    url: string;
    // Under which the options' fields find what they show.
    resourceUrl: string;
    // Plural, for the heading.
    label: string;
    // The selected records, or none for every matching record.
    keys?: string[];
    // Those deselected after selecting every matching record.
    except?: string[];
    // The selection's, or none for the list's own total.
    count?: number;
    open: boolean;
}>();

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const t = useTranslator();
const id = useId();
const page = usePage<{ url: string; records?: Records; resource?: Resource }>();

// The file keeps the export's order of its columns, whatever order the user checks them in.
const order = exporter.columns.map((column) => column.name);
const columns = ref<string[]>(exporter.columns.filter((column) => column.selected).map((column) => column.name));
const format = ref<ExportFormat>(exporter.formats[0] ?? 'csv');
const errors = ref<Record<string, string>>({});
const processing = ref(false);
const rows = computed(
    () =>
        count ?? (page.props.records ? recordsTotal(page.props.records, page.props.resource?.table.countLimit) : null),
);

const close = (next: boolean) => !processing.value && emit('update:open', next);

const check = (name: string, on: boolean) =>
    (columns.value = order.filter((column) => (column === name ? on : columns.value.includes(column))));

// An export holds every matching record, whatever the page.
const PAGING = ['page', 'per_page', 'cursor', 'total'];

// A file that streams downloads at once, through the one-time link that the server answers with. A queued one sends a
// notification once it is written, which the server's toast says.
const submit = () => {
    const query = new URL(page.props.url, window.location.origin).searchParams;
    for (const name of PAGING) query.delete(name);
    let answered = false;
    router.post(
        url,
        {
            query: query.toString(),
            columns: columns.value,
            format: format.value,
            ...(keys ? { keys } : {}),
            ...(except?.length ? { except } : {}),
        },
        {
            preserveScroll: true,
            preserveState: true,
            onStart: () => (processing.value = true),
            onError: (failed) => {
                answered = true;
                errors.value = failed;
            },
            onSuccess: () => {
                answered = true;
                emit('update:open', false);
            },
            onFinish: () => {
                processing.value = false;
                // A streamed file leaves the page for its download link, which answers neither.
                if (answered) return;
                emit('update:open', false);
                void toast({ status: 'info', title: t('exports.dialog.downloading') });
            },
        },
    );
};

// The server names any other kind of file.
const FORMATS: Record<string, string> = {
    csv: 'CSV',
    xlsx: 'Excel (XLSX)',
};
</script>

<template>
    <!--
        shortcut: an exporter's options form renders nothing until the transfer-options chunk lands; an exporter with
        options submits without them — upgrade when the form chunk opens the dialog's store.
    -->
    <ResponsiveDialog :open="open" @update:open="close">
        <DialogContent class="responsive-dialog modal sm:max-w-lg!">
            <DialogHeader>
                <DialogTitle>{{ t('exports.dialog.heading', { label }) }}</DialogTitle>
                <DialogDescription>
                    {{ rows === null ? t('exports.dialog.description') : t('exports.dialog.rows', { count: rows }) }}
                </DialogDescription>
            </DialogHeader>
            <FieldGroup>
                <FieldSet :data-invalid="!!errors.columns || undefined">
                    <FieldLegend variant="label">{{ t('exports.dialog.columns') }}</FieldLegend>
                    <div class="grid gap-3 sm:grid-cols-2">
                        <Field v-for="(column, index) in exporter.columns" :key="column.name" orientation="horizontal">
                            <Checkbox
                                :id="`${id}-column-${index}`"
                                :checked="columns.includes(column.name)"
                                :aria-invalid="!!errors.columns || undefined"
                                @update:checked="(on) => check(column.name, on === true)"
                            />
                            <FieldContent>
                                <FieldLabel :for="`${id}-column-${index}`" class="font-normal">
                                    {{ column.label }}
                                </FieldLabel>
                            </FieldContent>
                        </Field>
                    </div>
                    <FieldError>{{ errors.columns }}</FieldError>
                </FieldSet>
                <FieldSet v-if="exporter.formats.length > 1" :data-invalid="!!errors.format || undefined">
                    <FieldLegend :id="`${id}-format`" variant="label">{{ t('exports.dialog.format') }}</FieldLegend>
                    <RadioGroup
                        :value="format as never"
                        :aria-labelledby="`${id}-format`"
                        class="flex flex-wrap gap-x-6 gap-y-3"
                        @update:value="(next) => (format = next as ExportFormat)"
                    >
                        <Field v-for="option in exporter.formats" :key="option" orientation="horizontal" class="w-auto">
                            <RadioGroupItem :id="`${id}-format-${option}`" :value="option" />
                            <FieldLabel :for="`${id}-format-${option}`" class="font-normal">
                                {{ exporter.formatLabels?.[option] ?? FORMATS[option] ?? option }}
                            </FieldLabel>
                        </Field>
                    </RadioGroup>
                    <FieldError>{{ errors.format }}</FieldError>
                </FieldSet>
            </FieldGroup>
            <DialogFooter>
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
                    :disabled="columns.length === 0 || processing"
                    :aria-busy="processing || undefined"
                    @click="submit"
                >
                    <LoaderCircleIcon v-if="processing" class="animate-spin" />
                    {{ t('exports.dialog.submit') }}
                </Button>
            </DialogFooter>
        </DialogContent>
    </ResponsiveDialog>
</template>
