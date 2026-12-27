<script setup lang="ts">
import {
    entrySpan,
    isBuiltin,
    isCustomEntry,
    isCustomLayout,
    isEntry,
    isLayout,
    placement,
    shownComponents,
    type Component,
    type ColumnSpan,
    type CustomLayout,
    type EntryComponent,
    type LayoutComponent,
} from '@halogenhq/core';
import { gridColumns, gridItem, type PerSize } from '@halogenhq/core/grid';
import { computed, h, type CSSProperties, type VNode } from 'vue';
import EntryView from '@/components/entries/entry.vue';
import type { RenderSchema } from '@/components/entries/render-schema';
import HostComponent from '@/components/host-component.vue';
import type { Context } from '@/components/infolist-renderer';
import InfolistLayout from '@/components/infolist-layout.vue';
import CustomLayoutView from '@/components/layouts/custom-layout.vue';
import GridLayout from '@/components/fields/grid.vue';
import UnknownComponent from '@/components/unknown-component.vue';
import { cn } from '@/lib/cn';
// The items draw themselves for a repeatable entry's children and a host layout's slots.
import InfolistItems from '@/components/infolist-items.vue';

const { components, columns, fallback, context } = defineProps<{
    components: Component[];
    columns: PerSize<number>;
    // The span of a component without a `columnSpan`. An infolist holds no fields, so a field shows nothing.
    fallback: ColumnSpan;
    context: Context;
}>();

// The infolist renderer's own renderSchema: it draws a repeatable item's children with the item's states, in a grid
// that can fit its content.
const schema: RenderSchema = (children, schemaColumns, states, fits) =>
    h(GridLayout, { columns: schemaColumns, fits }, () =>
        h(InfolistItems, {
            components: children,
            columns: schemaColumns,
            fallback: 1 as ColumnSpan,
            context: { ...context, values: states.values, urls: states.urls },
        }),
    );

type Span = { className: string; style: Record<string, string> };

// What the infolist shows, each with its span: an entry, a layout, a host's layout or entry, or a notice for a
// component that no asset module registers.
type ShownItem =
    | {
          kind: 'entry';
          key: string;
          component: EntryComponent;
          span: Span;
          value: unknown;
          url?: string;
          schema?: RenderSchema;
      }
    | { kind: 'customEntry'; key: string; component: string; span: Span; value: unknown }
    | { kind: 'customLayout'; key: string; component: CustomLayout; span: Span; slots: VNode[] }
    | { kind: 'layout'; key: string; component: LayoutComponent; span: Span }
    | { kind: 'unknown'; key: string; name: string };

const shown = computed<ShownItem[]>(() =>
    shownComponents(components, 'view').flatMap((component, index): ShownItem => {
        if (isCustomEntry(component)) {
            return {
                kind: 'customEntry',
                key: `entry-${component.name}`,
                component: component.component,
                span: gridItem(columns, component, fallback),
                value: context.values[component.name],
            };
        }
        if (isCustomLayout(component)) {
            return {
                kind: 'customLayout',
                key: `layout-${index}`,
                component,
                span: gridItem(columns, component, fallback),
                // Each component it holds is a slot of its own, in a grid of one column.
                slots: shownComponents(component.children, 'view').map((child) =>
                    h(GridLayout, { columns: gridColumns({}) }, () =>
                        h(InfolistItems, {
                            components: [child],
                            columns: gridColumns({}),
                            fallback: 'full' as ColumnSpan,
                            context,
                        }),
                    ),
                ),
            };
        }
        if (!isBuiltin(component)) {
            return { kind: 'unknown', key: `unknown-${index}`, name: component.component };
        }
        const span = gridItem(
            columns,
            placement(component),
            fallback === 'full' && isEntry(component) ? entrySpan(component) : fallback,
        );
        if (isLayout(component)) {
            return { kind: 'layout', key: `layout-${index}`, component, span };
        }
        if (isEntry(component)) {
            return {
                kind: 'entry',
                key: `entry-${component.name}`,
                component,
                span,
                value: context.values[component.name],
                url: context.urls[component.name],
                schema,
            };
        }
        return { kind: 'unknown', key: `unknown-${index}`, name: component.component };
    }),
);
</script>

<template>
    <div
        v-for="item in shown"
        :key="item.key"
        :class="item.kind === 'unknown' ? 'col-span-full' : cn('min-w-0', item.span.className)"
        :style="item.kind === 'unknown' ? undefined : (item.span.style as CSSProperties)"
    >
        <EntryView
            v-if="item.kind === 'entry'"
            :component="item.component"
            :value="item.value"
            :url="item.url"
            :render-schema="item.schema"
            :render-suffix-action="context.renderSuffixAction"
        />
        <!-- shortcut: a custom entry's host component draws it, whose registry the slices after this one fill — a
             name that no asset module registers draws the notice. -->
        <HostComponent
            v-else-if="item.kind === 'customEntry'"
            :name="item.component"
            :props="{ component: item.component, value: item.value }"
        />
        <CustomLayoutView v-else-if="item.kind === 'customLayout'" :component="item.component" :slots="item.slots" />
        <InfolistLayout v-else-if="item.kind === 'layout'" :component="item.component" :context="context" />
        <UnknownComponent v-else :name="item.name" />
    </div>
</template>
