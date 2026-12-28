<script setup lang="ts">
import type { DateTimePicker, TimePicker } from '@halogenhq/core';
import { steppedTimes, withSeconds } from '@halogenhq/core/date-time';
import { TimeInput } from '@ui-sdk/vue/time-input';
import { Select as SelectRoot } from '@ui-sdk/vue/select';
import { computed } from 'vue';
import { controlState } from '@/components/fields/control-state';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// A seconds step keeps the segments rather than list every second, and the server checks it.
const { component, label, id, value, change, blur, describedBy, invalid, disabled } = defineProps<{
    component: TimePicker | DateTimePicker;
    label: string;
    id?: string;
    value: string | null;
    change: (time: string | null) => void;
    blur?: () => void;
    describedBy?: string;
    invalid: boolean;
    disabled: boolean;
}>();

const t = useTranslator();
const locale = useFormattingLocale();

const name = computed(() => (id ? undefined : t('forms.fields.date.time', { label })));
const readOnly = computed(() => component.readOnly ?? undefined);
const hoursStep = 'hoursStep' in component ? component.hoursStep : null;
const { minutesStep, withoutSeconds } = component;
const bounds = 'minTime' in component ? { min: component.minTime, max: component.maxTime } : { min: null, max: null };
const secondsStep = 'secondsStep' in component ? component.secondsStep : null;

const stepped = computed(() => {
    if (!((hoursStep || minutesStep) && !secondsStep)) return null;
    const times = steppedTimes(hoursStep ?? 1, minutesStep ?? 1, bounds.min, bounds.max);
    const current = value === null ? null : withSeconds(value);
    const clock = new Intl.DateTimeFormat(locale.value, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
    return (current === null || times.includes(current) ? times : [current, ...times].sort()).map((time) => ({
        value: time,
        label: clock.format(Date.parse(`1970-01-01T${time}Z`)),
    }));
});
</script>

<template>
    <!-- The stepped times are a select, whose trigger holds a definite width: a range's end counts it when it sizes
         its row, unlike a percentage, and it stands over the registry's fit and a field's full width. -->
    <SelectRoot
        v-if="stepped"
        :items="stepped"
        :value="value"
        :required="component.required"
        :disabled
        :read-only="readOnly"
        @update:value="(time: string | null) => change(time)"
    >
        <SelectTrigger
            :id
            :aria-label="name"
            :aria-invalid="invalid"
            :aria-describedby="describedBy"
            :class="
                cn(
                    'w-field-time! max-w-full tabular-nums data-[size=default]:h-control dark:hover:bg-transparent',
                    controlState({ readOnly, disabled }),
                )
            "
            @blur="blur"
        >
            <SelectValue />
        </SelectTrigger>
        <SelectContent>
            <SelectItem v-for="item in stepped" :key="item.value" :value="item.value" class="tabular-nums">
                {{ item.label }}
            </SelectItem>
        </SelectContent>
    </SelectRoot>
    <TimeInput
        v-else
        :locale="locale"
        :id
        :aria-label="id ? label : name"
        :value="value === null ? null : value.slice(0, withoutSeconds ? 5 : 8)"
        :granularity="withoutSeconds ? 'minute' : 'second'"
        :min="bounds.min?.slice(0, withoutSeconds ? 5 : 8)"
        :max="bounds.max?.slice(0, withoutSeconds ? 5 : 8)"
        :required="component.required"
        :disabled
        :read-only="readOnly"
        :aria-invalid="invalid"
        :aria-describedby="describedBy"
        :class="cn('h-control w-fit min-w-field-time! shrink-0 time-segments', controlState({ readOnly, disabled }))"
        @update:value="(time: string | null) => change(time)"
        @blur="blur"
    >
        <template #render="{ props, children }">
            <!-- The group is the control's box; the segments the primitive hands over are what it holds. -->
            <InputGroup v-bind="props">
                <component :is="children" v-if="children" />
            </InputGroup>
        </template>
    </TimeInput>
</template>
