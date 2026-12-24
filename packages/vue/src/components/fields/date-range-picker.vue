<script setup lang="ts">
import { errorId, type DateRangePicker, type DateTimePicker } from '@halogenhq/core';
import { zoneNote, type Parts } from '@halogenhq/core/date-time';
import type { FormDataConvertible } from '@inertiajs/core';
import {
    createDatePickerController,
    DatePicker,
    DatePickerContent,
    DatePickerInput,
    DatePickerTrigger,
} from '@ui-sdk/vue/date-picker';
import { CalendarIcon } from '@lucide/vue';
import type { ComponentPublicInstance } from 'vue';
import { computed, ref } from 'vue';
import { controlState, groupControlState } from '@/components/fields/control-state';
import TimeControl from '@/components/fields/time-control.vue';
import ZoneNote from '@/components/fields/zone-note.vue';
import { calendarProps, inputWidth, POPUP, usePickerParts, usePickerZone } from '@/components/fields/picker-parts';
import FieldHeading from '@/components/fields/field-heading.vue';
import CalendarMonths from '@/components/patterns/calendar-months.vue';
import FieldDescription from '@/components/ui/field/field-description.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldLegend from '@/components/ui/field/field-legend.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupButton from '@/components/ui/input-group/input-group-button.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// What one end of the range holds, as the renderer wires it: a whole DateTimePicker's field props.
type RangeEnd = {
    component: DateTimePicker;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
};

const { component, start, end } = defineProps<{
    component: DateRangePicker;
    start: RangeEnd;
    end: RangeEnd;
}>();

const t = useTranslator();
const locale = useFormattingLocale();
const controller = createDatePickerController();

// The group the popup sits under.
const rowEl = ref<HTMLElement | null>(null);
const setRow = (el: Element | ComponentPublicInstance | null) => {
    rowEl.value =
        ((el as ComponentPublicInstance | null)?.$el as HTMLElement | undefined) ?? (el as HTMLElement | null);
};

const zone = usePickerZone(start.component);
const startSide = usePickerParts(start.component, () => start.value, start.change, zone);
const endSide = usePickerParts(end.component, () => end.value, end.change, zone);
const ends = computed(() => [
    { field: start, side: startSide, isEnd: false },
    { field: end, side: endSide, isEnd: true },
]);

const offset = computed(() => zoneNote(start.component, startSide.parts.value, zone.value, locale.value));
const zoneId = computed(() => (offset.value ? `${start.id}-time-zone` : undefined));
const helperId = computed(() => (component.helperText ? `${start.id}-range-description` : undefined));
const legendId = `${start.id}-range`;
const range = computed(() => {
    const from = startSide.parts.value.date;
    const to = endSide.parts.value.date;
    return from !== null && to !== null ? ([from, to] as [string, string]) : null;
});

// Which ends hold text, read when an input is left or committed with Enter, for the values the range showed then: a
// range that the form resets shows its own ends again.
const startInput = ref<HTMLInputElement | null>(null);
const endInput = ref<HTMLInputElement | null>(null);
const setEnd = (el: HTMLInputElement | null, isEnd: boolean) => {
    if (isEnd) endInput.value = el;
    else startInput.value = el;
};
const shown = computed(() => `${start.value}|${end.value}`);
const typed = ref({ shown: shown.value, start: false, end: false });
const lone = computed(
    () => typed.value.shown === shown.value && range.value === null && typed.value.start !== typed.value.end,
);
const note = () => {
    typed.value = { shown: shown.value, start: !!startInput.value?.value, end: !!endInput.value?.value };
};
const focused = start.component.defaultFocusedDate;
const disabled = computed(() => start.disabled && end.disabled);
const readOnly = computed(() => start.component.readOnly ?? undefined);

const onRangeChange = (next: unknown) => {
    const [from, to] = Array.isArray(next) ? next : [null, null];
    startSide.write({ ...startSide.parts.value, date: from as string | null } as Parts);
    endSide.write({ ...endSide.parts.value, date: to as string | null } as Parts);
};
</script>

<!-- One calendar picks both ends, so a range is whole or empty: a date typed at one end alone writes nothing, and once
     its input is left the other end says that it is empty. -->
<template>
    <FieldSet
        :aria-labelledby="legendId"
        data-halogen-field="DateRangePicker"
        :data-halogen-state="start.error || end.error ? 'invalid' : 'valid'"
        :data-invalid="!!(start.error || end.error)"
        class="gap-2"
    >
        <FieldLegend :id="legendId" variant="label">{{ component.label }}</FieldLegend>
        <DatePicker
            :locale="locale"
            mode="range"
            :value="range"
            v-bind="calendarProps(start.component, zone)"
            :default-month="(startSide.parts.value.date ?? focused)?.slice(0, 7)"
            :disabled="disabled"
            :read-only="readOnly"
            :controller
            @update:value="onRangeChange"
        >
            <div :ref="setRow" class="flex flex-wrap items-start gap-x-3 gap-y-2">
                <div
                    v-for="{ field, side, isEnd } in ends"
                    :key="field.id"
                    data-halogen-field="DateTimePicker"
                    :data-halogen-state="
                        (field.error ?? (lone && (isEnd ? typed.start : typed.end))) ? 'invalid' : 'valid'
                    "
                    class="flex min-w-0 flex-col gap-2"
                >
                    <!-- Each end's button is named by its own field, as its input is: the range's label heads both. -->
                    <FieldHeading :component="field.component" :id="field.id" />
                    <div class="flex flex-wrap items-center gap-2">
                        <InputGroup
                            :class="cn('h-control max-w-(--input-width)', controlState({ readOnly, disabled }))"
                            :style="inputWidth(field.component)"
                        >
                            <DatePickerInput
                                :end="isEnd"
                                :ref="
                                    (input: Element | ComponentPublicInstance | null) => {
                                        const el =
                                            ((input as ComponentPublicInstance | null)?.$el as
                                                | HTMLInputElement
                                                | undefined) ?? (input as HTMLInputElement | null);
                                        setEnd(el, isEnd);
                                    }
                                "
                                :id="field.id"
                                :required="field.component.required"
                                :aria-invalid="!!(field.error ?? (lone && (isEnd ? typed.start : typed.end)))"
                                :aria-describedby="
                                    [
                                        zoneId,
                                        helperId,
                                        field.ariaDescribedBy,
                                        lone && (isEnd ? typed.start : typed.end) && !field.error
                                            ? errorId(field.id)
                                            : null,
                                    ]
                                        .filter(Boolean)
                                        .join(' ') || undefined
                                "
                                @blur="
                                    () => {
                                        note();
                                        field.blur?.();
                                    }
                                "
                                @keydown="(event: KeyboardEvent) => event.key === 'Enter' && note()"
                            >
                                <template #render="{ props }">
                                    <InputGroupInput v-bind="props" :class="groupControlState({ disabled })" />
                                </template>
                            </DatePickerInput>
                            <InputGroupAddon align="inline-end">
                                <!-- The picker's trigger is one part, the start's; the end's opens it too. -->
                                <InputGroupButton
                                    v-if="isEnd"
                                    size="icon-xs"
                                    aria-haspopup="dialog"
                                    :aria-label="t('forms.fields.date.choose', { label: field.component.label })"
                                    :disabled="field.disabled"
                                    @click="controller.toggle()"
                                >
                                    <CalendarIcon aria-hidden="true" />
                                </InputGroupButton>
                                <DatePickerTrigger
                                    v-else
                                    :aria-label="t('forms.fields.date.choose', { label: field.component.label })"
                                >
                                    <template #render="{ props: triggerProps, children }">
                                        <InputGroupButton size="icon-xs" variant="ghost" v-bind="triggerProps">
                                            <component :is="children" />
                                        </InputGroupButton>
                                    </template>
                                    <CalendarIcon aria-hidden="true" />
                                </DatePickerTrigger>
                            </InputGroupAddon>
                        </InputGroup>
                        <TimeControl
                            v-if="!field.component.withoutTime"
                            :component="field.component"
                            :label="field.component.label"
                            :value="side.parts.value.time"
                            :change="(time: string | null) => side.write({ ...side.parts.value, time } satisfies Parts)"
                            :blur="field.blur"
                            :described-by="
                                [
                                    zoneId,
                                    helperId,
                                    field.ariaDescribedBy,
                                    lone && (isEnd ? typed.start : typed.end) && !field.error
                                        ? errorId(field.id)
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .join(' ') || undefined
                            "
                            :invalid="!!(field.error ?? (lone && (isEnd ? typed.start : typed.end)))"
                            :disabled="field.disabled"
                        />
                        <ZoneNote v-if="isEnd && offset" :id="zoneId!" :offset="offset" />
                    </div>
                    <FieldError :id="errorId(field.id)">
                        {{
                            field.error ??
                            (lone && (isEnd ? typed.start : typed.end)
                                ? t('forms.fields.date.range_incomplete', { label: field.component.label })
                                : null)
                        }}
                    </FieldError>
                </div>
            </div>
            <DatePickerContent :anchor="rowEl" :class="POPUP">
                <CalendarMonths />
            </DatePickerContent>
        </DatePicker>
        <FieldDescription v-if="component.helperText" :id="helperId">{{ component.helperText }}</FieldDescription>
    </FieldSet>
</template>
