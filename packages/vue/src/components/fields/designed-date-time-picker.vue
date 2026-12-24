<script setup lang="ts">
import { errorId, type DateTimePicker } from '@halogenhq/core';
import { MIDNIGHT, partsOf, wireOf, zoneNote, type Parts } from '@halogenhq/core/date-time';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed, ref, watch } from 'vue';
import DatePickerControl from '@/components/fields/date-picker-control.vue';
import TimeControl from '@/components/fields/time-control.vue';
import ZoneNote from '@/components/fields/zone-note.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { useFormattingLocale, useTimeZone } from '@/lib/format';

// The store keeps the record's own value until the user changes it, so saving another field keeps its precision.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: DateTimePicker;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const panelZone = useTimeZone();
const zone = computed(() => component.timezone ?? panelZone.value);
const locale = useFormattingLocale();

const wire = computed(() => (typeof value === 'string' ? value : ''));

// A date picked without a time takes midnight, and a time picked without a date waits for one, unwritten. A value
// that the picker didn't write, such as a reset one, replaces what it shows.
const parts = ref<Parts>(partsOf(wire.value, component, zone.value));
const shown = ref(wire.value);
watch(wire, (next) => {
    if (shown.value !== next) {
        shown.value = next;
        parts.value = partsOf(next, component, zone.value);
    }
});

const write = (next: Parts) => {
    const written = wireOf(next, component, zone.value);
    parts.value =
        next.date !== null && next.time === null && !component.withoutTime ? { ...next, time: MIDNIGHT } : next;
    if ((written ?? '') === shown.value) return;
    shown.value = written ?? '';
    change(written);
};

const offset = computed(() => zoneNote(component, parts.value, zone.value, locale.value));
const zoneId = computed(() => (offset.value ? `${id}-time-zone` : undefined));
const describedBy = computed(() => [zoneId.value, ariaDescribedBy].filter(Boolean).join(' ') || undefined);
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <!-- The date, the time and the zone sit in a row that wraps in a narrow column, such as an aside's. -->
        <div class="flex flex-wrap items-center gap-2">
            <DatePickerControl
                :component
                :id
                :label="component.label"
                :value="parts.date"
                :change="(date: string | null) => write({ ...parts, date })"
                :blur
                :described-by="describedBy"
                :invalid="!!error"
                :disabled
                :zone="zone"
            />
            <TimeControl
                v-if="!component.withoutTime"
                :component
                :label="component.label"
                :value="parts.time"
                :change="(time: string | null) => write({ ...parts, time })"
                :blur
                :described-by="describedBy"
                :invalid="!!error"
                :disabled
            />
            <ZoneNote v-if="offset" :id="zoneId!" :offset="offset" />
        </div>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
