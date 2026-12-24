<script setup lang="ts">
import { colorClass, hintId, type FieldBase } from '@halogenhq/core';
import FieldNoteActions from '@/components/fields/form-actions.vue';
import { HTML_TEXT_CLASS } from '@/components/fields/field-slot.vue';
import Icon from '@/components/icon.vue';
import Tip from '@/components/patterns/tip.vue';
import { computed } from 'vue';

const { component, id } = defineProps<{
    component: FieldBase;
    id: string;
}>();

const hintClass = computed(() =>
    component.hintColor ? colorClass(component.hintColor, 'text') : 'text-muted-foreground',
);
</script>

<!-- An inline label's subgrid places the hint in the control's last column, at its end. -->
<template>
    <span class="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 justify-self-end">
        <span
            v-if="component.hint || component.hintHtml || component.hintIcon"
            :id="hintId(id)"
            :class="['flex items-center gap-1 text-sm', hintClass]"
        >
            <Tip v-if="component.hintIcon && component.hintIconTooltip" :text="component.hintIconTooltip" type="label">
                <template #trigger="{ props: tipProps }">
                    <span
                        v-bind="tipProps"
                        class="inline-flex rounded-sm hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                        <Icon :name="component.hintIcon" aria-hidden="true" class="size-3.5" />
                    </span>
                </template>
            </Tip>
            <Icon v-else-if="component.hintIcon" :name="component.hintIcon" aria-hidden="true" class="size-3.5" />
            <!-- The server rendered it from Markdown and sanitized it. -->
            <span v-if="component.hintHtml" v-html="component.hintHtml" :class="HTML_TEXT_CLASS" />
            <template v-else-if="component.hint">{{ component.hint }}</template>
        </span>
        <FieldNoteActions v-if="component.hintActions?.length" :actions="component.hintActions" place="hint" />
    </span>
</template>
