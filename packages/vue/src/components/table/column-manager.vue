<script setup lang="ts">
import { colorClass, sameJson, type Column, type TableLayout } from '@halogenhq/core';

// Fork-only: where the manager renders (upstream's Table contract carries no
// such field — an upstream-PR candidate alongside the feature itself).
type ColumnManagerLayout = 'modal';
import { h, mergeProps, onBeforeUnmount, ref, shallowRef } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import ColumnManagerDraft from '@/components/table/column-manager-draft.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogFooter from '@/components/ui/dialog/dialog-footer.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';
import Separator from '@/components/ui/separator.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const DROPDOWN_WIDTHS: Record<number, string> = {
    1: 'w-sm',
    2: 'w-3xl',
    3: 'w-5xl',
    4: 'w-7xl',
};

const MODAL_WIDTHS: Record<number, string> = {
    1: 'sm:max-w-md',
    2: 'sm:max-w-3xl',
    3: 'sm:max-w-5xl',
    4: 'sm:max-w-7xl',
};

const {
    columns,
    layout,
    defaultLayout,
    managerLayout,
    managerColumns = 1,
    measure,
    title,
    class: className,
} = defineProps<{
    columns: Column[];
    layout: TableLayout;
    // What Reset returns to.
    defaultLayout: TableLayout;
    managerLayout?: ColumnManagerLayout;
    managerColumns?: number;
    // Pinning a column keeps the width it renders at.
    measure: (id: string) => number | undefined;
    // The table keeps the column that names each row after the pinned ones while the viewer doesn't pin it.
    title?: string;
    class?: string;
}>();

const emit = defineEmits<{
    // Apply hands the table the draft once the manager has closed, so the table's new layout renders after the exit.
    apply: [layout: TableLayout];
}>();

const t = useTranslator();
const open = ref(false);
const draft = ref(layout);
const applied = shallowRef<TableLayout | null>(null);

const change = (next: boolean) => {
    if (next) draft.value = layout;
    open.value = next;
};
const flush = () => {
    const next = applied.value;
    applied.value = null;
    if (next) emit('apply', next);
};
// A manager that leaves the page before its exit ends, with the View it sits in, still applies its draft.
onBeforeUnmount(flush);
const complete = (next: boolean) => {
    if (!next) flush();
};

const trigger = (props: Record<string, unknown>) =>
    h(Button, mergeProps({ variant: 'outline', class: cn('h-control', controlSurface, className) }, props), () =>
        t('table.columns'),
    );

const buttons = () =>
    h('div', { class: 'flex items-center justify-end gap-2' }, [
        h(
            Button,
            {
                variant: 'ghost',
                size: 'sm',
                disabled: sameJson(draft.value, defaultLayout),
                onClick: () => (draft.value = defaultLayout),
            },
            () => t('table.layout.reset'),
        ),
        h(
            Button,
            {
                size: 'sm',
                class: cn('h-control-sm', colorClass('primary', 'solid')),
                disabled: sameJson(draft.value, layout),
                onClick: () => {
                    applied.value = draft.value;
                    open.value = false;
                },
            },
            () => t('table.filters.apply'),
        ),
    ]);
</script>

<template>
    <ResponsiveDialog
        v-if="managerLayout === 'modal'"
        :open="open"
        @update:open="change"
        @open-change-complete="complete"
    >
        <Button
            variant="outline"
            :class="cn('h-control', controlSurface, className)"
            aria-haspopup="dialog"
            @click="change(true)"
        >
            {{ t('table.columns') }}
        </Button>
        <DialogContent :class="cn('responsive-dialog modal @container', MODAL_WIDTHS[managerColumns])">
            <DialogHeader>
                <DialogTitle>{{ t('table.columns') }}</DialogTitle>
            </DialogHeader>
            <ColumnManagerDraft
                :columns="columns"
                :draft="draft"
                :grid-columns="managerColumns"
                :measure="measure"
                :title="title"
                :on-change="(next) => (draft = next)"
            />
            <DialogFooter>
                <component :is="buttons()" />
            </DialogFooter>
        </DialogContent>
    </ResponsiveDialog>
    <Popover v-else :open="open" @update:open="change" @open-change-complete="complete">
        <PopoverTrigger>
            <template #render="{ props }"><component :is="trigger(props)" /></template>
        </PopoverTrigger>
        <PopoverContent
            align="end"
            :class="cn('responsive-dialog @container max-w-(--available-width) gap-3', DROPDOWN_WIDTHS[managerColumns])"
        >
            <ColumnManagerDraft
                :columns="columns"
                :draft="draft"
                :grid-columns="managerColumns"
                :measure="measure"
                :title="title"
                :on-change="(next) => (draft = next)"
            />
            <Separator />
            <component :is="buttons()" />
        </PopoverContent>
    </Popover>
</template>
