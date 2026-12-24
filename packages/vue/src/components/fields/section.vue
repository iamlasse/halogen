<script lang="ts">
import { slug } from '@halogenhq/core';

// The anchor of a section, which the form's table of contents links to.
export function sectionId(heading: string) {
    return `section-${slug(heading)}`;
}
</script>

<script setup lang="ts">
import { readJson, writeJson, type Section } from '@halogenhq/core';
import { watch, type HTMLAttributes } from 'vue';
import Icon from '@/components/icon.vue';
import SectionPattern from '@/components/patterns/section.vue';
import { useBrowserState } from '@/lib/use-hydrated';
import { useRememberedKey } from '@/lib/use-query-key';

const {
    component,
    invalid = false,
    nested,
    class: className,
} = defineProps<{
    component: Section;
    // Whether one of the section's fields has an error, which expands a collapsed section.
    invalid?: boolean;
    // Whether the section is inside another card, which then draws it flat, its title one level down.
    nested?: boolean;
    class?: HTMLAttributes['class'];
}>();

const { heading, description, collapsible, collapsed } = component;
const remembered = useRememberedKey(component.persistCollapsed ? `section:${sectionId(heading)}` : null);
const open = useBrowserState(
    () => !collapsed || invalid,
    () => {
        const stored = remembered.value && readJson(remembered.value, 'text');
        return (stored ? stored === 'open' : !collapsed) || invalid;
    },
);

watch(
    () => invalid,
    (now) => {
        if (now) open.value = true;
    },
);

const toggle = (next: boolean) => {
    open.value = next;
    if (remembered.value) writeJson(remembered.value, next ? 'open' : 'collapsed', 'text');
};
</script>

<template>
    <!-- `invalid` doesn't bubble, so it is caught on the way down. The state changes at once, and the browser focuses
         the control it reports before the panel has drawn again. -->
    <SectionPattern
        :id="sectionId(heading)"
        :title="heading"
        :heading-level="nested ? 3 : 2"
        :description
        :variant="nested ? 'flat' : component.compact ? 'compact' : 'card'"
        :secondary="component.secondary"
        :aside="component.aside"
        :collapsible="collapsible"
        :open="open"
        :class="className"
        @update:open="toggle"
        @invalid.capture="open = true"
    >
        <template v-if="component.icon" #icon>
            <Icon :name="component.icon" aria-hidden="true" class="size-4 shrink-0" />
        </template>
        <slot />
    </SectionPattern>
</template>
