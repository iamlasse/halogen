<script setup lang="ts">
import { errorId, type DateTimePicker } from '@halogenhq/core';
import { zoneNote } from '@halogenhq/core/date-time';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed } from 'vue';
import DatePickerControl from '@/components/fields/date-picker-control.vue';
import CalendarTimeOptions from '@/components/fields/calendar-time-options.vue';
import ZoneNote from '@/components/fields/zone-note.vue';
import { usePickerParts, usePickerZone } from '@/components/fields/picker-parts';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { useFormattingLocale } from '@/lib/format';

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

const zone = usePickerZone(component);
const locale = useFormattingLocale();
const { parts, write } = usePickerParts(component, () => value, change, zone);

const time = computed(() =>
    component.withoutTime ? null : (parts.value.time?.slice(0, component.withoutSeconds ? 5 : 8) ?? null),
);
const offset = computed(() => zoneNote(component, parts.value, zone.value, locale.value));
const zoneId = computed(() => (offset.value ? `${id}-time-zone` : undefined));
const describedBy = computed(() => [zoneId.value, ariaDescribedBy].filter(Boolean).join(' ') || undefined);
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <!-- The picker and the zone sit in a row that wraps in a narrow column, such as an aside's. -->
        <div class="flex flex-wrap items-center gap-2">
            <DatePickerControl
                :component
                :id
                :label="component.label"
                :value="parts.date"
                :change="(date: string | null) => write({ date, time })"
                :blur
                :described-by="describedBy"
                :invalid="!!error"
                :disabled
                :zone="zone"
            >
                <template v-if="time" #summary>
                    <span class="whitespace-nowrap tabular-nums text-foreground">{{ time }}</span>
                </template>
                <template v-if="!component.withoutTime" #time>
                    <CalendarTimeOptions
                        :component
                        :value="time"
                        :change="(next: string) => write({ date: parts.date, time: next })"
                        :blur
                        :disabled
                    />
                </template>
            </DatePickerControl>
            <ZoneNote v-if="offset" :id="zoneId!" :offset="offset" />
        </div>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
