import type { DateTimePicker } from '@halogenhq/core';
import { MIDNIGHT, partsOf, wireOf, type Parts } from '@halogenhq/core/date-time';
import type { CSSProperties } from 'vue';
import { computed, ref, watch, type ComputedRef, type Ref } from 'vue';
import { useTimeZone } from '@/lib/format';

// The calendar's popup, which a small touch screen shows as a sheet.
export const POPUP =
    'rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-md outline-hidden data-[presentation=sheet]:rounded-b-none';

// The date's input is as wide as its container lets it, up to the field's `inputWidth`.
export function inputWidth(component: DateTimePicker): CSSProperties {
    return { '--input-width': component.inputWidth };
}

export function usePickerZone(component: DateTimePicker): ComputedRef<string> {
    const panelZone = useTimeZone();
    return computed(() => component.timezone ?? panelZone.value);
}

// A date picked without a time takes midnight, and a time picked without a date waits for one, unwritten. A value that
// the picker didn't write, such as a reset one, replaces what it shows.
export function usePickerParts(
    component: DateTimePicker,
    value: () => unknown,
    onChange: (value: never) => void,
    zone: ComputedRef<string>,
): { parts: Ref<Parts>; write: (next: Parts) => void } {
    const wire = computed(() => (typeof value() === 'string' ? (value() as string) : ''));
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
        onChange(written as never);
    };
    return { parts, write };
}

// The calendar's own props, from the field's bounds and habits.
export function calendarProps(component: DateTimePicker, zone: string) {
    return {
        min: component.minDate ?? undefined,
        max: component.maxDate ?? undefined,
        unavailable: component.disabledDates?.length ? component.disabledDates : undefined,
        weekStartsOn: component.firstDayOfWeek ?? undefined,
        closeOnSelect: !component.withoutClosingOnDateSelection,
        timeZone: component.withoutTime || component.withoutTimezone ? undefined : zone,
    };
}
