<script setup lang="ts">
import { type Component, type LayoutComponent, type Tab, type Tabs as TabsComponent } from '@halogenhq/core';
import { gridColumns, type PerSize } from '@halogenhq/core/grid';
import { flexItem } from '@halogenhq/core/flex';
import { h } from 'vue';
import type { Context } from '@/components/infolist-renderer';
import InfolistItems from '@/components/infolist-items.vue';
import InfolistLazySection from '@/components/infolist-lazy-section.vue';
import FieldsetLayout from '@/components/layouts/fieldset.vue';
import FlexLayout from '@/components/layouts/flex.vue';
import TabsLayout from '@/components/layouts/tabs.vue';
import SectionLayout from '@/components/fields/section.vue';
import GridLayout from '@/components/fields/grid.vue';

const { component, context } = defineProps<{
    component: LayoutComponent;
    context: Context;
}>();

// A section's and a tab's components are laid out in the infolist's columns.
const infolistColumns = (children: Component[], childContext: Context) =>
    h(GridLayout, { columns: childContext.columns }, () =>
        h(InfolistItems, {
            components: children,
            columns: childContext.columns,
            fallback: 'full' as const,
            context: childContext,
        }),
    );

// The components of a grid, a group, a fieldset or a flex item are laid out in their own columns.
const ownColumns = (children: Component[], columns: PerSize<number>) =>
    h(GridLayout, { columns }, () =>
        h(InfolistItems, { components: children, columns, fallback: 1 as const, context }),
    );

// The tabs of a tab set, which are the set's children that are tabs.
const tabsOf = (set: TabsComponent) =>
    (set.children as Component[]).filter((child): child is Tab & { component: 'Tab' } => child.component === 'Tab');

// A tab's components sit in the infolist's columns, flat where the set holds them in its card.
const tabOf = (set: TabsComponent, tab: Tab) =>
    infolistColumns(tab.children, { ...context, nested: context.nested || (set.contained ?? true) });
</script>

<template>
    <SectionLayout
        v-if="component.component === 'Section'"
        :component="component"
        :nested="context.nested"
        :render-record-action="context.renderHeaderAction"
    >
        <InfolistLazySection
            v-if="component.lazy"
            :section="component.lazy"
            :heading="component.heading"
            :context="context"
        >
            <template #default="{ loaded }">
                <component :is="infolistColumns(component.children, { ...loaded, nested: true })" />
            </template>
        </InfolistLazySection>
        <component v-else :is="infolistColumns(component.children, { ...context, nested: true })" />
    </SectionLayout>
    <component
        v-else-if="
            component.component === 'Grid' || component.component === 'Group' || component.component === 'FusedGroup'
        "
        :is="ownColumns(component.children, gridColumns(component.columns ?? {}))"
    />
    <!-- An infolist holds no fields, so fused ones show only what else the group holds. -->
    <FlexLayout v-else-if="component.component === 'Flex'" :component="component">
        <div
            v-for="(child, index) in component.children"
            :key="index"
            :class="flexItem(component, child as { grow?: boolean | null })"
        >
            <component :is="ownColumns([child], gridColumns({}))" />
        </div>
    </FlexLayout>
    <FieldsetLayout v-else-if="component.component === 'Fieldset'" :component="component">
        <component :is="ownColumns(component.children, gridColumns(component.columns))" />
    </FieldsetLayout>
    <TabsLayout
        v-else-if="component.component === 'Tabs'"
        :component="component"
        :tabs="tabsOf(component).map((tab) => ({ tab, errors: 0 }))"
        :render-tab="(tab) => tabOf(component, tab)"
    />
    <!-- An infolist has no wizard and no fields, so one shows its steps' components as they are, and a date range
         shows nothing, as its pickers do. -->
    <component v-else :is="infolistColumns((component as { children: Component[] }).children, context)" />
</template>
