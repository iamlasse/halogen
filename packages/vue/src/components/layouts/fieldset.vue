<script setup lang="ts">
import type { Fieldset } from '@halogenhq/core';
import type { HTMLAttributes } from 'vue';
import FieldLegend from '@/components/ui/field/field-legend.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import { cn } from '@/lib/cn';

const { component, class: className } = defineProps<{
    component: Fieldset;
    class?: HTMLAttributes['class'];
}>();

const contained = component.contained ?? true;
</script>

<template>
    <!-- Without its border, a fieldset's legend reads as a heading, so the group still shows where it starts. A legend
         is no item of the fieldset's gap, so its own margin sets it off the first field. WebKit stretches it across the
         flex column, which takes the border's whole top edge. -->
    <FieldSet :class="cn('min-w-0 gap-3', contained && 'rounded-lg border px-4 pt-1 pb-4', className)">
        <FieldLegend :variant="contained ? 'label' : 'legend'" :class="contained ? 'w-fit mb-0 px-1' : 'w-fit mb-3'">
            {{ component.label }}
        </FieldLegend>
        <slot />
    </FieldSet>
</template>
