<script setup lang="ts">
import type { Component, FormStore, OptionLabels, ResponsiveCount } from '@halogenhq/core';
import { gridColumns, type PerSize } from '@halogenhq/core/grid';
import { pageCards } from '@halogenhq/core/page-cards';
import { router } from '@inertiajs/vue3';
import { computed, h, provide, ref, watchPostEffect, type VNode } from 'vue';
import type { FormContext, FormFiles } from '@/components/form/form-context';
import { FORM_STORE } from '@/components/fields/form-actions';
import FormItems from '@/components/form/form-items.vue';
import GridLayout from '@/components/fields/grid.vue';
import SectionBody from '@/components/patterns/section-body.vue';
import { useKept } from '@/lib/use-kept';
import { useFocusFirstError } from '@/lib/use-focus-first-error';
import { useSnapshot } from '@/lib/use-snapshot';

const {
    store,
    resourceUrl,
    optionsUrl,
    optionLabels = {},
    entryUrls = {},
    // The form's columns unless it sets its own.
    columns = { default: 1, md: 2 },
    recordKey,
    files,
    fillsPage = false,
    // The fields in a row that wraps, each in its own box.
    row = false,
    autofocus,
} = defineProps<{
    store: FormStore;
    resourceUrl: string;
    // The selects and the host's fields whose options the server finds ask for them under it: the resource's own
    // unless it says otherwise.
    optionsUrl?: string;
    // The records that the relationship fields have chosen, by field.
    optionLabels?: OptionLabels;
    entryUrls?: Record<string, string>;
    columns?: ResponsiveCount;
    // A relationship select that ignores the record being edited leaves it out.
    recordKey?: string;
    files?: FormFiles;
    // A page's form shows its fields in cards: its sections are cards, and the fields between them sit in a card of
    // their own, where a section is drawn flat.
    fillsPage?: boolean;
    row?: boolean;
    // The field whose control the form focuses, over the store's own pick.
    autofocus?: string;
}>();

// The triggers of a field's hint or affix actions read the form's store through this.
provide(FORM_STORE, store);

const form = useSnapshot(store, (form) => form);
const operation = computed(() => form.value.operation);
const failed = computed(() => Object.keys(form.value.errors).length > 0);
const pending = computed(() => form.value.processing);
const focused = computed(() => form.value.fields.find((field) => field.autofocus)?.name);
const layout = computed(() => gridColumns(columns));

// In a grid of their own columns, one column each. The same function for as long as the form draws.
const renderItems = (components: Component[], columns: PerSize<number>, context: FormContext): VNode[] => [
    h(GridLayout, { columns }, () => h(FormItems, { components, columns, fallback: 1, context })),
];

// The same object for as long as the form draws the same things, so that only what follows a value draws again. The
// selects ask for their options under the form's resource unless it says otherwise.
const given = useKept(() => ({
    resourceUrl,
    optionsUrl: optionsUrl ?? resourceUrl,
    optionLabels,
    entryUrls,
    columns: layout.value,
    recordKey,
    files,
}));
const context = computed((): FormContext => ({
    ...given.value,
    store,
    operation: operation.value,
    renderItems,
}));
// Inside a card, a section is drawn flat rather than as a card of its own.
const nested = computed((): FormContext => ({ ...context.value, nested: true }));

const root = ref<HTMLElement | null>(null);
// The grid's own box, since a component's ref is its instance rather than its element.
const setRoot = (instance: unknown) => {
    root.value = (instance as { $el?: HTMLElement } | null)?.$el ?? null;
};
useFocusFirstError(root, pending, failed);

// On a full load, and after a visit to the page, which otherwise focuses the page's heading.
const focusName = computed(() => (operation.value === 'view' ? undefined : (autofocus ?? focused.value)));
watchPostEffect((onCleanup) => {
    const name = focusName.value;
    if (!name) return;
    const focus = () => document.getElementById(name)?.focus({ preventScroll: true });
    focus();
    const off = router.on('navigate', focus);
    onCleanup(off);
});

// Core's `pageCards`: a component that draws its own card shows as it is, and each run of the others sits in a card
// of its own.
const cards = computed(() => (fillsPage ? pageCards(form.value.components, operation.value) : []));
</script>

<template>
    <!-- The fields in a row that wraps, each in a box of its column's least width. The form's own box is the grid, as it
         is in react, so a page's stylesheet finds it at the same place. -->
    <div v-if="row" ref="root" data-halogen-form="" class="flex min-w-0 flex-wrap items-end gap-x-field-x gap-y-field">
        <FormItems :components="form.components" :columns="context.columns" fallback="full" :context="context" wraps />
    </div>
    <GridLayout v-else :ref="setRoot" data-halogen-form="" :columns="layout">
        <FormItems
            v-if="!fillsPage"
            :components="form.components"
            :columns="context.columns"
            fallback="full"
            :context="context"
        />
        <template v-else>
            <template v-for="(card, index) in cards" :key="index">
                <FormItems
                    v-if="card.framed"
                    :components="card.components"
                    :columns="context.columns"
                    fallback="full"
                    :context="context"
                />
                <div v-else class="col-span-full min-w-0">
                    <div data-halogen-card="" class="section-card">
                        <SectionBody>
                            <GridLayout :columns="layout">
                                <FormItems
                                    :components="card.components"
                                    :columns="context.columns"
                                    fallback="full"
                                    :context="nested"
                                />
                            </GridLayout>
                        </SectionBody>
                    </div>
                </div>
            </template>
        </template>
    </GridLayout>
</template>
