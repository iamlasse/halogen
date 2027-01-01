<script setup lang="ts">
import { errorId, type DateTimePicker } from '@halogenhq/core';
import { nativeText, toWire, zoneNote } from '@halogenhq/core/date-time';
import type { FormDataConvertible } from '@inertiajs/core';
import { computed, ref, watch } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import ZoneNote from '@/components/fields/zone-note.vue';
import { controlState, groupControlState } from '@/components/fields/control-state';
import Icon from '@/components/icon.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import Input from '@/components/ui/input.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale, useTimeZone } from '@/lib/format';

// The browser's own picker, which reads the wire's value as the zone's local time shows it.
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

const { name, required, withoutTime, minDate, maxDate, readOnly, prefixIcon, suffixIcon } = component;
const panelZone = useTimeZone();
const zone = computed(() => component.timezone ?? panelZone.value);
const zoneless = computed(() => !!(withoutTime || component.withoutTimezone));
const length = computed(() => (component.withoutSeconds ? 16 : 19));
const wire = computed(() => (typeof value === 'string' ? value : ''));
const show = (text: string) => nativeText(text, component, zone.value, length.value);
const bound = (day: string, time: string) => (withoutTime ? day : `${day}T${time}`.slice(0, length.value));

const input = ref(show(wire.value));
const shown = ref(wire.value);
watch(wire, (next) => {
    if (shown.value !== next) {
        shown.value = next;
        input.value = show(next);
    }
});

const offset = computed(() =>
    zoneNote(
        component,
        { date: input.value.slice(0, 10) || null, time: input.value.slice(11) || null },
        zone.value,
        useFormattingLocale().value,
    ),
);
const zoneId = computed(() => (offset.value ? `${id}-time-zone` : undefined));

const onType = (text: string) => {
    const next = toWire(text, zoneless.value, zone.value);
    input.value = text;
    shown.value = next;
    change(next === '' ? null : next);
};

const box = computed(() =>
    cn(
        'h-control',
        controlState({ readOnly, disabled }),
        withoutTime ? 'max-w-(--input-width)' : 'max-w-field-date-time',
    ),
);
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <div
            class="flex flex-wrap items-center gap-2"
            :style="withoutTime ? { '--input-width': component.inputWidth } : undefined"
        >
            <InputGroup v-if="prefixIcon || suffixIcon" :aria-disabled="disabled || undefined" :class="box">
                <InputGroupInput
                    :id
                    :name
                    :type="withoutTime ? 'date' : 'datetime-local'"
                    :step="withoutTime ? undefined : component.withoutSeconds ? 60 : 1"
                    :min="minDate ? bound(minDate, '00:00:00') : undefined"
                    :max="maxDate ? bound(maxDate, '23:59:59') : undefined"
                    :required
                    :disabled
                    :read-only="readOnly ?? undefined"
                    :model-value="input"
                    :aria-invalid="!!error"
                    :aria-describedby="[zoneId, ariaDescribedBy].filter(Boolean).join(' ') || undefined"
                    :class="cn('dark:scheme-dark', groupControlState({ disabled }))"
                    @update:model-value="(next: string | undefined) => onType(next ?? '')"
                    @blur="blur"
                />
                <InputGroupAddon v-if="prefixIcon" align="inline-start">
                    <Icon :name="prefixIcon" aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupAddon v-if="suffixIcon" align="inline-end">
                    <Icon :name="suffixIcon" aria-hidden="true" />
                </InputGroupAddon>
            </InputGroup>
            <Input
                v-else
                :id
                :name
                :type="withoutTime ? 'date' : 'datetime-local'"
                :step="withoutTime ? undefined : component.withoutSeconds ? 60 : 1"
                :min="minDate ? bound(minDate, '00:00:00') : undefined"
                :max="maxDate ? bound(maxDate, '23:59:59') : undefined"
                :required
                :disabled
                :read-only="readOnly ?? undefined"
                :model-value="input"
                :aria-invalid="!!error"
                :aria-describedby="[zoneId, ariaDescribedBy].filter(Boolean).join(' ') || undefined"
                :class="cn('dark:scheme-dark', box)"
                @update:model-value="(next: string | undefined) => onType(next ?? '')"
                @blur="blur"
            />
            <ZoneNote v-if="offset" :id="zoneId!" :offset="offset" />
        </div>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
