<script setup lang="ts">
import { descriptionId, type FieldBase } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import FieldCharacterCount from '@/components/fields/field-character-count.vue';
import FieldSlotPart, { HTML_TEXT_CLASS } from '@/components/fields/field-slot.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';

// Under the id that `descriptionId` gives, so that the control is described by it.
const { component, id, value } = defineProps<{
    component: FieldBase & { maxLength?: number | null };
    id: string;
    value?: FormDataConvertible;
}>();
</script>

<template>
    <FieldDescription v-if="component.helperText || component.helperTextHtml" :id="descriptionId(id)">
        <!-- The server rendered it from Markdown and sanitized it. -->
        <span v-if="component.helperTextHtml" v-html="component.helperTextHtml" :class="HTML_TEXT_CLASS" />
        <template v-else>{{ component.helperText }}</template>
    </FieldDescription>
    <div
        v-if="component.belowContent?.length"
        class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
    >
        <template v-for="(slot, index) in component.belowContent" :key="index">
            <FieldCharacterCount v-if="slot.type === 'characterCount'" :value="value" :max="component.maxLength" />
            <FieldSlotPart v-else :part="slot" />
        </template>
    </div>
</template>
