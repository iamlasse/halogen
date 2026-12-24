<script setup lang="ts">
import {
    CalendarGrid,
    CalendarHeading,
    CalendarNext,
    CalendarPrevious,
    CalendarWeekday,
    CalendarWeekdays,
    CalendarWeeks,
} from '@ui-sdk/vue/calendar';
import { ChevronLeftIcon, ChevronRightIcon } from '@lucide/vue';
import type { CSSProperties, HTMLAttributes } from 'vue';
import { buttonVariants } from '@/components/ui/button.vue';
import CalendarDay from '@/components/ui/calendar/calendar-day.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// A date picker's calendar: its month with Previous and Next around the heading, worded in the panel's language, and
// the registry's days, each a small control that grows to the coarse pointer's hit size. It sits in a date picker's
// popup, whose root holds the calendar's state.
const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();

const t = useTranslator();
const arrow = cn(
    buttonVariants({ variant: 'ghost' }),
    'z-10 size-(--cell-size) p-0 select-none data-disabled:opacity-50 rtl:[&_svg]:rotate-180',
);
</script>

<template>
    <div
        data-slot="calendar"
        :class="cn('relative w-fit p-2', className)"
        :style="{ '--cell-size': 'var(--control-h-sm)', '--cell-radius': 'var(--radius-md)' } as CSSProperties"
    >
        <div class="absolute inset-x-2 top-2 flex items-center justify-between gap-1">
            <CalendarPrevious :aria-label="t('forms.fields.date.previous_month')" :class="arrow">
                <ChevronLeftIcon class="size-4 rtl:rotate-180" aria-hidden="true" />
            </CalendarPrevious>
            <CalendarNext :aria-label="t('forms.fields.date.next_month')" :class="arrow">
                <ChevronRightIcon class="size-4 rtl:rotate-180" aria-hidden="true" />
            </CalendarNext>
        </div>
        <CalendarGrid class="w-full border-collapse">
            <caption class="mb-4">
                <div class="flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)">
                    <CalendarHeading class="text-sm font-medium select-none" />
                </div>
            </caption>
            <CalendarWeekdays class="[&>tr]:flex">
                <template #default="{ index }">
                    <CalendarWeekday
                        :index="index"
                        class="flex-1 rounded-(--cell-radius) text-small font-normal text-muted-foreground select-none"
                    >
                        <template #default="{ state }">{{ state.label.slice(0, 2) }}</template>
                    </CalendarWeekday>
                </template>
            </CalendarWeekdays>
            <CalendarWeeks class="[&>tr]:mt-2 [&>tr]:flex [&>tr]:w-full [&>tr>td]:flex-1">
                <template #default="{ cell }">
                    <CalendarDay :value="cell.date" />
                </template>
            </CalendarWeeks>
        </CalendarGrid>
    </div>
</template>
