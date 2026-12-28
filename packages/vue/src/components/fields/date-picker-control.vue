<script setup lang="ts">
import type { DateTimePicker } from '@halogenhq/core';
import {
    createDatePickerController,
    DatePicker,
    DatePickerContent,
    DatePickerInput,
    DatePickerTrigger,
} from '@ui-sdk/vue/date-picker';
import { CalendarIcon } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { computed, ref } from 'vue';
import { controlState, groupControlState } from '@/components/fields/control-state';
import CalendarMonths from '@/components/patterns/calendar-months.vue';
import Icon from '@/components/icon.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupButton from '@/components/ui/input-group/input-group-button.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// The date's picker: the input with its trigger, and the calendar's popup, which a small touch screen shows as a
// sheet.
const POPUP =
    'rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-md outline-hidden data-[presentation=sheet]:rounded-b-none';

const {
    component,
    id,
    label,
    value,
    change,
    blur,
    describedBy,
    invalid,
    disabled,
    zone,
    class: className,
} = defineProps<{
    component: DateTimePicker;
    id: string;
    label: string;
    value: string | null;
    change: (date: string | null) => void;
    blur?: () => void;
    describedBy?: string;
    invalid: boolean;
    disabled: boolean;
    zone: string;
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();
const locale = useFormattingLocale();

const controller = createDatePickerController();
const { defaultFocusedDate: focused, prefixIcon, suffixIcon } = component;

// The month the picker opens on: the value's, or the focused default's.
const defaultMonth = computed(() => (value ?? focused)?.slice(0, 7));
const onOpenChangeComplete = (open: boolean) => {
    if (open && value === null && focused) controller.focus(focused);
};
const boxClasses = cn(
    'h-control max-w-(--input-width)',
    controlState({ readOnly: component.readOnly, disabled }),
    className,
);
</script>

<template>
    <DatePicker
        :locale="locale"
        :value="value"
        :min="component.minDate ?? undefined"
        :max="component.maxDate ?? undefined"
        :unavailable="component.disabledDates?.length ? component.disabledDates : undefined"
        :week-starts-on="component.firstDayOfWeek ?? undefined"
        :close-on-select="!$slots.time && !component.withoutClosingOnDateSelection"
        :time-zone="component.withoutTime || component.withoutTimezone ? undefined : zone"
        :default-month="defaultMonth"
        :controller
        :disabled
        :read-only="component.readOnly ?? undefined"
        @update:value="(next: unknown) => change(typeof next === 'string' ? next : null)"
        @open-change-complete="onOpenChangeComplete"
    >
        <InputGroup :class="boxClasses" :style="{ '--input-width': component.inputWidth }">
            <DatePickerInput
                :id
                :required="component.required"
                :aria-invalid="invalid"
                :aria-describedby="describedBy"
                @blur="blur"
            >
                <template #render="{ props }">
                    <InputGroupInput v-bind="props" :class="groupControlState({ disabled })" />
                </template>
            </DatePickerInput>
            <InputGroupAddon v-if="prefixIcon" align="inline-start">
                <Icon :name="prefixIcon" aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
                <slot name="summary" />
                <Icon v-if="suffixIcon" :name="suffixIcon" aria-hidden="true" />
                <DatePickerTrigger :aria-label="t('forms.fields.date.choose', { label })">
                    <template #render="{ props: triggerProps, children }">
                        <InputGroupButton size="icon-xs" variant="ghost" v-bind="triggerProps">
                            <component :is="children" />
                        </InputGroupButton>
                    </template>
                    <CalendarIcon aria-hidden="true" />
                </DatePickerTrigger>
            </InputGroupAddon>
        </InputGroup>
        <DatePickerContent :class="POPUP">
            <div class="flex">
                <CalendarMonths />
                <div v-if="$slots.time" class="flex gap-1 border-s p-2">
                    <slot name="time" />
                </div>
            </div>
        </DatePickerContent>
    </DatePicker>
</template>
