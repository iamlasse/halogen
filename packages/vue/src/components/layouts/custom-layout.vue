<script setup lang="ts">
import { layoutSlot, type CustomLayout } from '@halogenhq/core';
import { registeredElement } from '@halogenhq/core/registry';
import { computed, type VNode } from 'vue';
import HostComponent from '@/components/host-component.vue';
import HostElement from '@/components/host-element.vue';
import { useIsHydrated } from '@/lib/use-hydrated';

// A host's layout, whose asset module registers its component. `slots` holds its children in their order, which a
// custom element takes in its light DOM under the slots that its order names.
const { component, slots } = defineProps<{
    component: CustomLayout;
    slots: VNode[];
}>();

const hydrated = useIsHydrated();
const isElement = computed(() => !!registeredElement(component.component));
const slotNames = computed(() => slots.map((_, index) => layoutSlot(index)));
</script>

<template>
    <!-- The server runs no asset module, so the browser draws the layout, as `HostComponent` does for a component and
         `HostElement` for an element. -->
    <HostComponent v-if="!hydrated || !isElement" :name="component.component" :props="{ component, slots }" />
    <HostElement v-else :name="component.component" :props="{ component, slotNames }">
        <div
            v-for="(slot, index) in slots"
            :key="slotNames[index]"
            v-bind="{ slot: slotNames[index] } as Record<string, unknown>"
            class="min-w-0"
        >
            <component :is="slot" />
        </div>
    </HostElement>
</template>
