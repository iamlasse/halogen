<script setup lang="ts">
import { showsRequiredMark, type FieldBase, type FieldSlot } from '@halogenhq/core';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { ENTRY_LABEL } from '@/components/entries/entry-label';
import { controlSurface } from '@/components/fields/control-state';
import FieldSlotPart from '@/components/fields/field-slot.vue';
import FieldNote from '@/components/fields/field-note.vue';
import { useIsViewPage } from '@/components/fields/form-actions';
import { useLiveFields } from '@/components/fields/live-fields';
import PresenceAvatars from '@/components/presence-avatars.vue';
import RequiredMark from '@/components/fields/required-mark.vue';
import Button from '@/components/ui/button.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import FieldLegend from '@/components/ui/field/field-legend.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The mark sits outside the label, so the control's name stays the label's words. The row is one label line high, so
// that the controls of a row of fields start at one height, and a hint that doesn't fit beside the label wraps under
// it, from its start, rather than over the control.
const {
    component,
    id,
    legendId,
    class: className,
} = defineProps<{
    component: FieldBase;
    id: string;
    // Names a group of controls, such as a radio's, with a legend instead of a label. A legend stays its fieldset's
    // first child, so the hint follows it rather than sharing its row.
    legendId?: string;
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();
const viewing = useIsViewPage();

// One label line high, so that the controls of a row of fields start at one height.
const ROW = 'flex min-h-5 flex-wrap items-center justify-between gap-x-2 gap-y-1';

const labelClass = computed(() => cn(component.hiddenLabel && 'sr-only', viewing.value && ENTRY_LABEL, className));
const mark = computed(() => showsRequiredMark(component));

// What another user is doing to the field: their avatars while they are in it, and a button that opens the choice of
// the value to keep when what they saved conflicts with the user's.
const live = useLiveFields();
const focused = computed(() => (live ? live.focusedOn(id) : []));
const conflict = computed(() => live?.conflictOf(id));
const hasLive = computed(() => focused.value.length > 0 || !!conflict.value);
const conflictName = computed(() => conflict.value?.by?.name ?? t('realtime.someone'));

const textSlots = computed(() => (component.afterLabel ?? []).filter((slot: FieldSlot) => slot.type === 'text'));
const hasSlots = computed(() => textSlots.value.length > 0 || hasLive.value);
const hasNote = computed(
    () => !!(component.hint || component.hintHtml || component.hintIcon || component.hintActions?.length),
);
const hasExtras = computed(() => mark.value || hasSlots.value || hasNote.value);
</script>

<template>
    <template v-if="legendId">
        <FieldLegend
            :id="legendId"
            variant="label"
            :class="
                cn(
                    'mb-2 [[data-invalid=true]>&]:text-destructive',
                    viewing && 'data-[variant=label]:text-xs',
                    labelClass,
                )
            "
            :data-field-control="id"
        >
            {{ component.label }}
            <span v-if="mark" aria-hidden="true" class="text-sm leading-none font-medium text-danger-text">*</span>
        </FieldLegend>
        <!-- A fieldset colours nothing when it's invalid, where a field colours its label. The legend is no flex
             item, so its margin alone sets it as far over the control as a label's gap. -->
        <span v-if="mark" class="sr-only"><RequiredMark /></span>
        <div v-if="hasSlots || hasNote" :class="ROW">
            <span v-if="hasSlots" class="flex h-5 items-center gap-1.5">
                <FieldSlotPart v-for="(slot, index) in textSlots" :key="index" :part="slot" />
                <template v-if="hasLive">
                    <PresenceAvatars
                        :members="focused"
                        size="sm"
                        :label="t('realtime.in_field', { label: component.label })"
                    />
                    <Button
                        v-if="conflict && live"
                        type="button"
                        variant="outline"
                        size="xs"
                        :class="controlSurface"
                        @click="live.review()"
                    >
                        {{ t('realtime.saved_value', { name: conflictName }) }}
                    </Button>
                </template>
            </span>
            <FieldNote v-if="hasNote" :component :id />
        </div>
    </template>
    <template v-else-if="!hasExtras">
        <div v-if="!component.hiddenLabel" :class="ROW">
            <FieldLabel :for="id" :class="labelClass" :data-field-control="id">{{ component.label }}</FieldLabel>
        </div>
        <!-- A hidden label still names the control for assistive technology, but nothing shows. -->
        <FieldLabel v-else :for="id" :class="labelClass" :data-field-control="id">{{ component.label }}</FieldLabel>
    </template>
    <template v-else>
        <div :class="ROW">
            <span class="flex items-center gap-2">
                <span class="flex items-baseline">
                    <FieldLabel :for="id" :class="labelClass" :data-field-control="id">
                        {{ component.label }}
                    </FieldLabel>
                    <RequiredMark v-if="mark" />
                </span>
                <span v-if="hasSlots" class="flex h-5 items-center gap-1.5">
                    <FieldSlotPart v-for="(slot, index) in textSlots" :key="index" :part="slot" />
                    <template v-if="hasLive">
                        <PresenceAvatars
                            :members="focused"
                            size="sm"
                            :label="t('realtime.in_field', { label: component.label })"
                        />
                        <Button
                            v-if="conflict && live"
                            type="button"
                            variant="outline"
                            size="xs"
                            :class="controlSurface"
                            @click="live.review()"
                        >
                            {{ t('realtime.saved_value', { name: conflictName }) }}
                        </Button>
                    </template>
                </span>
            </span>
            <FieldNote v-if="hasNote" :component :id />
        </div>
    </template>
</template>
