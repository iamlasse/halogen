<script setup lang="ts">
import type { Alignment, EntryComponent } from '@halogenhq/core';
import { computed } from 'vue';
import CopyButton from '@/components/copy-button.vue';
import EntryContent from '@/components/entries/entry-content.vue';
import type { RenderSchema } from '@/components/entries/render-schema';
import type { RenderSuffixAction } from '@/components/entries/render-suffix-action';
import { ENTRY_LABEL } from '@/components/entries/entry-label';
import EntryValue from '@/components/entries/entry-value.vue';
import Field from '@/components/ui/field/field.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';
import FieldTitle from '@/components/ui/field/field-title.vue';
import { cn } from '@/lib/cn';

// shortcut: the record's suffix action draws where the View page hands the renderer down, and a translatable entry's
// fallback locale comes with the slices after this one.
const { component, value, url, inForm, renderSchema, renderSuffixAction } = defineProps<{
    component: EntryComponent;
    value: unknown;
    // As the server gave the entry on this record.
    url?: string;
    // Whether the entry sits among the fields of a form that isn't a View page, whose labels its own matches.
    inForm?: boolean;
    // Only an infolist renders a repeatable entry's children.
    renderSchema?: RenderSchema;
    // Only a record's View page runs a suffix action.
    renderSuffixAction?: RenderSuffixAction;
}>();

// A value lies in a flex box, which `items-*` aligns, and its text lines, which `text-*` aligns.
const ALIGNMENTS: Record<Alignment, string> = {
    start: 'items-start text-start',
    center: 'items-center text-center',
    end: 'items-end text-end',
};

// An entry has no control and no value in a form store. An inline label keeps a column of one width, which keeps the
// values of an infolist's inline entries in line.
const labelId = `${component.name}-label`;
const copyable = 'copyable' in component && !!component.copyable;
const suffix = component.suffixAction?.state ? (renderSuffixAction?.(component.suffixAction) ?? null) : null;
const titleClass = computed(() =>
    cn(
        inForm ? 'min-h-5 leading-snug' : ENTRY_LABEL,
        component.hiddenLabel && 'sr-only',
        component.inlineLabel && 'w-32 flex-none! pt-0.5 sm:w-40',
    ),
);
const valueClass = computed(() =>
    cn('flex min-w-0 flex-1 flex-col gap-1', component.alignment && ALIGNMENTS[component.alignment]),
);
</script>

<template>
    <!-- An inline label keeps its column, which the registry's horizontal field would grow, level with the value's
         first line. -->
    <Field
        role="group"
        :aria-labelledby="labelId"
        :orientation="component.inlineLabel ? 'horizontal' : 'vertical'"
        :class="component.inlineLabel && 'items-start'"
    >
        <FieldTitle :id="labelId" :class="titleClass">
            {{ component.label }}
        </FieldTitle>
        <div :class="valueClass">
            <div
                v-if="copyable || suffix"
                class="flex min-w-0 gap-1"
                :class="component.component === 'ColorEntry' ? 'items-center' : 'items-start'"
            >
                <div class="min-w-0">
                    <EntryValue :url :tooltip="component.tooltip" :new-tab="!!component.openUrlInNewTab">
                        <EntryContent :component :value :render-schema />
                    </EntryValue>
                </div>
                <CopyButton v-if="copyable" :label="component.label" :value />
                <component :is="suffix" v-if="suffix" />
            </div>
            <EntryValue v-else :url :tooltip="component.tooltip" :new-tab="!!component.openUrlInNewTab">
                <EntryContent :component :value :render-schema />
            </EntryValue>
            <FieldDescription v-if="component.helperText">{{ component.helperText }}</FieldDescription>
        </div>
    </Field>
</template>
