<script setup lang="ts">
import type { DateTimePicker } from '@halogenhq/core';
import { MIDNIGHT, withSeconds } from '@halogenhq/core/date-time';
import { Listbox, ListboxItem } from '@ui-sdk/vue/listbox';
import { computed } from 'vue';
import { buttonVariants } from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

const { component, value, change, disabled, blur } = defineProps<{
    component: DateTimePicker;
    value: string | null;
    change: (time: string) => void;
    disabled: boolean;
    blur?: () => void;
}>();
const t = useTranslator();
const options = (limit: number, step = 1) =>
    Array.from({ length: Math.ceil(limit / Math.max(1, step)) }, (_, i) => String(i * step).padStart(2, '0'));
const columns = computed(() => [
    { label: t('forms.fields.date.hours'), values: options(24, component.hoursStep) },
    { label: t('forms.fields.date.minutes'), values: options(60, component.minutesStep) },
    ...(component.withoutSeconds
        ? []
        : [{ label: t('forms.fields.date.seconds'), values: options(60, component.secondsStep) }]),
]);
const selected = computed(() => (value ? withSeconds(value).split(':') : []));
function select(index: number, next: string | null) {
    if (next === null) return;
    const parts = withSeconds(value ?? MIDNIGHT).split(':');
    parts[index] = next;
    change(parts.slice(0, columns.value.length).join(':'));
}
const cell = cn(
    buttonVariants({ variant: null, size: 'icon' }),
    'flex size-(--control-h-sm) shrink-0 rounded-md border-0 p-0 font-normal tabular-nums focus-visible:ring-inset not-data-[selected]:hover:bg-muted not-data-[selected]:hover:text-foreground data-[selected]:bg-primary data-[selected]:text-primary-foreground',
);
</script>

<template>
    <Listbox
        v-for="(column, index) in columns"
        :key="index"
        :aria-label="column.label"
        :value="selected[index] ?? null"
        :disabled
        :read-only="component.readOnly"
        class="flex w-(--control-h-sm) flex-col gap-1 overflow-y-auto overscroll-contain contain-size scrollbar-none"
        @update:value="(next: string | null) => select(index, next)"
        @focusout="
            (event: FocusEvent) => {
                if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) blur?.();
            }
        "
    >
        <ListboxItem v-for="option in column.values" :key="option" :value="option" :class="cell">{{
            option
        }}</ListboxItem>
    </Listbox>
</template>
