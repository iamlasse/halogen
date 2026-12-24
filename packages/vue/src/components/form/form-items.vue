<script setup lang="ts">
import {
    isBuiltin,
    isCustomEntry,
    isCustomField,
    isCustomLayout,
    isEntry,
    isLayout,
    isRelated,
    placement,
    shownComponents,
    type Component,
    type ColumnSpan,
    type EntryComponent,
    type FieldComponent,
    type LayoutComponent,
} from '@halogenhq/core';
import { flexItem } from '@halogenhq/core/flex';
import { gridColumns, gridItem, type PerSize } from '@halogenhq/core/grid';
import { computed, type CSSProperties } from 'vue';
import EntryView from '@/components/entries/entry.vue';
import type { FormContext } from '@/components/form/form-context';
import FormField from '@/components/form/form-field.vue';
import FormLayout from '@/components/form/form-layout.vue';
import { isHidden } from '@/components/form/form-renderer';
import CustomLayoutView from '@/components/layouts/custom-layout.vue';
import UnknownComponent from '@/components/unknown-component.vue';
import { cn } from '@/lib/cn';
import { useSnapshot } from '@/lib/use-snapshot';

type Place = { className?: string; style?: CSSProperties };

// The form's items, each spanning its `columnSpan`, or else `fallback`, from its `columnStart`; in a `flex`'s row, or
// one that wraps, each takes its place in the row instead. A layout's and a group's children draw through this same
// component.
const {
    components,
    columns,
    fallback,
    context,
    flex,
    wraps = false,
} = defineProps<{
    components: Component[];
    columns: PerSize<number>;
    fallback: ColumnSpan;
    context: FormContext;
    // The `flex` whose row the items take their places in.
    flex?: Component & { children: Component[] };
    wraps?: boolean;
}>();

const { store, operation } = context;
const form = useSnapshot(store, (form) => form);

const shown = computed(() => shownComponents(components, operation));
const name = (component: Component) => (component as { component: string }).component;

const placeOf = (component: Component): Place => {
    if (wraps) return { className: 'min-w-column max-w-full' };
    if (flex) return { className: flexItem(flex as never, component as { grow?: boolean | null }) };
    const { className, style } = gridItem(columns, isBuiltin(component) ? placement(component) : component, fallback);
    return { className, style: style as CSSProperties };
};

// Core's `inline-label` puts the label beside the control once the field's grid is `sm` wide.
const inlineLabel = (component: Component) =>
    ('inlineLabel' in component && component.inlineLabel) || context.inlineLabel ? 'inline-label' : undefined;

// A layout or a content component that its conditions hide stays mounted, as its fields, which carry the conditions
// too.
const hiddenOf = (component: Component) => {
    void form.value;
    return isHidden(component, form.value, operation);
};
const stateOf = (component: Component) => {
    void form.value;
    return store.getField((component as { name: string }).name).state;
};
const errorOf = (component: Component) => {
    void form.value;
    return store.getField((component as { name: string }).name).error;
};
const recordValue = (component: Component) => {
    void form.value;
    return form.value.record?.[(component as { name: string }).name];
};

type Kind = 'field' | 'hidden' | 'layout' | 'entry' | 'customLayout' | 'unknown' | 'list';

const kind = (component: Component): Kind => {
    if (isCustomField(component)) return 'field';
    if (isCustomLayout(component)) return 'customLayout';
    if (!isBuiltin(component)) return isCustomEntry(component) ? 'entry' : 'unknown';
    if (isLayout(component)) return 'layout';
    if (isEntry(component)) return 'entry';
    // The store carries a `Hidden` field's value, which nothing shows.
    if (name(component) === 'Hidden') return 'hidden';
    // The repeater's and the builder's items come with their slice; until then the list shows as unknown.
    if (name(component) === 'Repeater' || name(component) === 'Builder') return 'list';
    // The tree, file and editor fields, and the content components, come with their slices.
    if (['TreeSelect', 'FileUpload', 'RichEditor', 'MarkdownEditor', 'CodeEditor'].includes(name(component)))
        return 'unknown';
    return 'field';
};

// A host's layout holds each of its components as a slot of its own, in a grid of one column.
const slotsOf = (component: Component) =>
    shownComponents((component as { children: Component[] }).children, operation).flatMap((child) =>
        context.renderItems([child], gridColumns({}), context),
    );

const keyOf = (component: Component, index: number) =>
    'name' in component ? String(component.name) : `${name(component)}-${index}`;
</script>

<template>
    <template v-for="(component, index) in shown" :key="keyOf(component, index)">
        <!-- The store carries a `Hidden` field's value, which nothing shows. -->
        <div v-if="kind(component) === 'hidden'" hidden />
        <div v-else-if="kind(component) === 'unknown' || kind(component) === 'list'" class="col-span-full">
            <UnknownComponent :name="name(component)" />
        </div>
        <div
            v-else-if="kind(component) === 'field'"
            :hidden="stateOf(component).hidden"
            :data-halogen-field="name(component)"
            :data-halogen-state="errorOf(component) ? 'invalid' : 'valid'"
            :class="cn('min-w-0', inlineLabel(component), placeOf(component).className)"
            :style="placeOf(component).style"
        >
            <FormField :component="component as FieldComponent" :context="context" />
        </div>
        <div
            v-else-if="kind(component) === 'layout'"
            :hidden="hiddenOf(component) || isRelated(component as LayoutComponent)"
            :class="cn('min-w-0', placeOf(component).className)"
            :style="placeOf(component).style"
        >
            <FormLayout :component="component as LayoutComponent" :context="context" />
        </div>
        <div
            v-else-if="kind(component) === 'entry'"
            :class="cn('min-w-0', placeOf(component).className)"
            :style="placeOf(component).style"
        >
            <EntryView
                :component="component as EntryComponent"
                :value="recordValue(component)"
                :url="context.entryUrls[String((component as { name: string }).name)]"
                in-form
            />
        </div>
        <div
            v-else
            :hidden="hiddenOf(component)"
            :class="cn('min-w-0', placeOf(component).className)"
            :style="placeOf(component).style"
        >
            <CustomLayoutView :component="component as never" :slots="slotsOf(component)" />
        </div>
    </template>
</template>
