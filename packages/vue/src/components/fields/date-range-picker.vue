<script setup lang="ts">
import {
    errorId,
    changeField,
    leaveField,
    type DateRangePicker,
    type DateTimePicker,
    type FieldComponent,
} from '@halogenhq/core';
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
import type { FormContext } from '@/components/form/form-context';
import { isControlDisabled } from '@/components/form/form-context';
import { cn } from '@/lib/cn';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';
import { useFormField } from '@/lib/use-form-store';

const { component, context } = defineProps<{
    component: DateRangePicker;
    context: FormContext;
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

// The ends are whole fields of the store, each following its own snapshot, with parts that hold its date and time
// apart. What one end shows: its picker as its page requires it, its id under the range's prefixes, its own error.
const ends = component.children
    .filter(
        (child): child is Extract<FieldComponent, { component: 'DateTimePicker' }> =>
            typeof child === 'object' &&
            child !== null &&
            'component' in child &&
            (child as { component?: string }).component === 'DateTimePicker',
    )
    .map((picker, position) => {
        const field = useFormField(context.store, picker.name);
        const required = picker.required || (picker.requiredOn ?? []).includes(context.operation);
        const shown = required === picker.required ? picker : { ...picker, required };
        const side = usePickerParts(
            shown,
            () => field.value.value,
            (next) => changeField(context.store, picker, next),
            zone,
        );
        return {
            picker: shown,
            side,
            id: (context.idPrefix ?? '') + picker.name,
            change: (next: FormDataConvertible) => changeField(context.store, picker, next),
            blur: () => leaveField(context.store, picker, context.operation),
            error: computed(() => field.value.error),
            disabled: computed(() => isControlDisabled(picker, field.value.state, context.operation, false)),
            isEnd: position === 1,
        };
    });

const panelZone = useTimeZone();
// The ends share the start's zone, which the picker reads before the first access.
const zone = computed(() => (ends[0]?.picker.timezone ?? panelZone.value) as string);
const start = ends[0];
const offset = computed(() => zoneNote(start.picker, start.side.parts.value, zone.value, locale.value));
const zoneId = computed(() => (offset.value ? `${start.id}-time-zone` : undefined));
const helperId = computed(() => (component.helperText ? `${start.id}-range-description` : undefined));
const legendId = `${start.id}-range`;
const range = computed(() => {
    const from = start.side.parts.value.date;
    const to = ends[1]?.side.parts.value.date ?? null;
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
const shown = computed(() => `${ends.map((end) => String(end.side.parts.value.date ?? '')).join('|')}`);
const typed = ref({ shown: shown.value, start: false, end: false });
const lone = computed(
    () => typed.value.shown === shown.value && range.value === null && typed.value.start !== typed.value.end,
);
const note = () => {
    typed.value = { shown: shown.value, start: !!startInput.value?.value, end: !!endInput.value?.value };
};
const focused = start.picker.defaultFocusedDate;
const disabled = computed(() => ends.every((end) => end.disabled.value));
const readOnly = computed(() => start.picker.readOnly ?? undefined);

const onRangeChange = (next: unknown) => {
    const [from, to] = Array.isArray(next) ? next : [null, null];
    start.side.write({ ...start.side.parts.value, date: from as string | null } as Parts);
    ends[1]?.side.write({ ...ends[1].side.parts.value, date: to as string | null } as Parts);
};
</script>

<!-- One calendar picks both ends, so a range is whole or empty: a date typed at one end alone writes nothing, and once
     its input is left the other end says that it is empty. -->
<template>
    <FieldSet
        :aria-labelledby="legendId"
        data-halogen-field="DateRangePicker"
        :data-halogen-state="ends.some((end) => end.error.value) ? 'invalid' : 'valid'"
        :data-invalid="!!ends.some((end) => end.error.value)"
        class="gap-2"
    >
        <FieldLegend :id="legendId" variant="label">{{ component.label }}</FieldLegend>
        <DatePicker
            :locale="locale"
            mode="range"
            :value="range"
            v-bind="calendarProps(start.picker, zone)"
            :default-month="(start.side.parts.value.date ?? focused)?.slice(0, 7)"
            :disabled="disabled"
            :read-only="readOnly"
            :controller
            @update:value="onRangeChange"
        >
            <div :ref="setRow" class="flex flex-wrap items-start gap-x-3 gap-y-2">
                <div
                    v-for="end in ends"
                    :key="end.id"
                    data-halogen-field="DateTimePicker"
                    :data-halogen-state="
                        end.error.value || (lone && (end.isEnd ? typed.start : typed.end)) ? 'invalid' : 'valid'
                    "
                    class="flex min-w-0 flex-col gap-2"
                >
                    <!-- Each end's button is named by its own field, as its input is: the range's label heads both. -->
                    <FieldHeading :component="end.picker" :id="end.id" />
                    <div class="flex flex-wrap items-center gap-2">
                        <InputGroup
                            :class="cn('h-control max-w-(--input-width)', controlState({ readOnly, disabled }))"
                            :style="inputWidth(end.picker)"
                        >
                            <DatePickerInput
                                :end="end.isEnd"
                                :ref="
                                    (input: Element | ComponentPublicInstance | null) => {
                                        const el =
                                            ((input as ComponentPublicInstance | null)?.$el as
                                                | HTMLInputElement
                                                | undefined) ?? (input as HTMLInputElement | null);
                                        setEnd(el, end.isEnd);
                                    }
                                "
                                :id="end.id"
                                :required="end.picker.required"
                                :aria-invalid="!!(end.error.value ?? (lone && (end.isEnd ? typed.start : typed.end)))"
                                :aria-describedby="
                                    [
                                        zoneId,
                                        helperId,

                                        lone && (end.isEnd ? typed.start : typed.end) && !end.error.value
                                            ? errorId(end.id)
                                            : null,
                                    ]
                                        .filter(Boolean)
                                        .join(' ') || undefined
                                "
                                @blur="
                                    () => {
                                        note();
                                        end.blur();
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
                                    v-if="end.isEnd"
                                    size="icon-xs"
                                    aria-haspopup="dialog"
                                    :aria-label="t('forms.fields.date.choose', { label: end.picker.label })"
                                    :disabled="end.disabled.value"
                                    @click="controller.toggle()"
                                >
                                    <CalendarIcon aria-hidden="true" />
                                </InputGroupButton>
                                <DatePickerTrigger
                                    v-else
                                    :aria-label="t('forms.fields.date.choose', { label: end.picker.label })"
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
                            v-if="!end.picker.withoutTime"
                            :component="end.picker"
                            :label="end.picker.label"
                            :value="end.side.parts.value.time"
                            :change="
                                (time: string | null) =>
                                    end.side.write({ ...end.side.parts.value, time } satisfies Parts)
                            "
                            :blur="end.blur"
                            :described-by="
                                [
                                    zoneId,
                                    helperId,

                                    lone && (end.isEnd ? typed.start : typed.end) && !end.error.value
                                        ? errorId(end.id)
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .join(' ') || undefined
                            "
                            :invalid="!!(end.error.value ?? (lone && (end.isEnd ? typed.start : typed.end)))"
                            :disabled="end.disabled.value"
                        />
                        <ZoneNote v-if="end.isEnd && offset" :id="zoneId!" :offset="offset" />
                    </div>
                    <FieldError :id="errorId(end.id)">
                        {{
                            end.error.value ??
                            (lone && (end.isEnd ? typed.start : typed.end)
                                ? t('forms.fields.date.range_incomplete', { label: end.picker.label })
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
