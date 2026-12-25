<script setup lang="ts">
import { hasError, type Component, type LayoutComponent, type ResponsiveCount } from '@halogenhq/core';
import { gridColumns, type PerSize } from '@halogenhq/core/grid';
import { computed } from 'vue';
import SectionField from '@/components/fields/section.vue';
import DateRangePickerField from '@/components/fields/date-range-picker.vue';
import type { FormContext } from '@/components/form/form-context';
import FormItems from '@/components/form/form-items.vue';
import { fieldNames } from '@/components/form/form-renderer';
import FieldsetLayout from '@/components/layouts/fieldset.vue';
import FlexLayout from '@/components/layouts/flex.vue';
import GridLayout from '@/components/fields/grid.vue';
import { useSnapshot } from '@/lib/use-snapshot';

type Laid = { component: Component; children: Component[]; columns?: ResponsiveCount };

// A section's, a tab's and a wizard step's components are laid out in the form's columns unless they set their own,
// and those of a grid, a group, a fieldset or fused fields in their own. A tab set, a wizard, a fused group and a
// related record's form come with their slices; until then their components show as they are.
const { component, context } = defineProps<{
    component: LayoutComponent;
    context: FormContext;
}>();

const form = useSnapshot(context.store, (form) => form);

const laid = (): { columns: PerSize<number>; fallback: 'full' | 1 } => {
    const own = part.value.columns;
    const columns = own && Object.keys(own).length > 0 ? gridColumns(own) : context.columns;
    return { columns, fallback: columns === context.columns ? 'full' : 1 };
};

const kind = computed(() => component.component);
const part = computed(
    (): Laid =>
        ({
            component,
            children: 'children' in component ? component.children : [],
            columns: 'columns' in component ? component.columns : undefined,
        }) as Laid,
);

// The section's fields, one of whose errors expands and colours it.
const sectionNames = computed(() =>
    kind.value === 'Section' ? fieldNames(part.value.children, context.operation) : [],
);
const sectionInvalid = computed(() => {
    void form.value;
    return sectionNames.value.some((name) => hasError(form.value.errors, name));
});

// A layout around the components puts their fields' labels beside their inputs.
const inlines = computed(() => 'inlineLabel' in component && !!component.inlineLabel);
const inner = computed((): FormContext => (inlines.value ? { ...context, inlineLabel: true } : context));
// Inside a card, a section is drawn flat rather than as a card of its own.
// A section's fields lay out in the section's context, which a layout around them may have given inline labels.
const nested = computed((): FormContext => ({ ...inner.value, nested: true }));

const own = computed(() => gridColumns(part.value.columns ?? {}));

const is = (name: LayoutComponent['component']) => kind.value === name;
</script>

<template>
    <SectionField
        v-if="is('Section')"
        :component="component as never"
        :invalid="sectionInvalid"
        :nested="context.nested"
    >
        <GridLayout :columns="laid().columns">
            <FormItems
                :components="part.children"
                :columns="laid().columns"
                :fallback="laid().fallback"
                :context="nested"
            />
        </GridLayout>
    </SectionField>
    <DateRangePickerField v-else-if="is('DateRangePicker')" :component="component as never" :context="context" />
    <FlexLayout v-else-if="is('Flex')" :component="component as never">
        <FormItems
            :components="part.children"
            :columns="context.columns"
            fallback="full"
            :context="context"
            :flex="component as never"
        />
    </FlexLayout>
    <FieldsetLayout v-else-if="is('Fieldset')" :component="component as never">
        <GridLayout :columns="own">
            <FormItems :components="part.children" :columns="own" :fallback="1" :context="context" />
        </GridLayout>
    </FieldsetLayout>
    <GridLayout v-else-if="is('Grid') || is('Group')" :columns="own">
        <FormItems :components="part.children" :columns="own" :fallback="1" :context="context" />
    </GridLayout>
    <!-- Only tabs and a wizard hold a tab and a step, so one anywhere else shows its components as they are. -->
    <GridLayout
        v-else-if="is('Tab') || is('Step') || is('Tabs') || is('Wizard') || is('FusedGroup')"
        :columns="laid().columns"
    >
        <FormItems :components="part.children" :columns="laid().columns" :fallback="laid().fallback" :context="inner" />
    </GridLayout>
</template>
