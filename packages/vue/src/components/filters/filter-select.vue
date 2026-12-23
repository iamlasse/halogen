<script lang="ts">
import type { Filter, FilterValue } from '@halogenhq/core';
import type { FilterOf, FilterOption } from '@halogenhq/core/filters';
import type { VNode } from 'vue';

export type FilterProps<F extends Filter = Filter> = {
    filter: F;
    // `undefined` when the table isn't filtered by it.
    value: FilterValue | undefined;
    // By value, with those of the related records that the filter has chosen.
    labels: Record<string, string>;
    // The label above the control names it, unless `popup` does.
    labelId?: string;
    popup?: FilterPopup;
};

// In place of the select's own trigger, a button that says what the filter keeps, such as "Stage: Draft".
export type FilterPopup = {
    trigger: VNode;
    label: string;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    onOpenChangeComplete?: (open: boolean) => void;
};

// The checkbox at the option's start takes the place of the check at its end.
export const CHECKBOX_ITEM = 'ps-2 pe-2 [&>.absolute]:hidden!';
</script>

<script setup lang="ts">
import { chosenSummary, placeholder, toList } from '@halogenhq/core/filters';
import { Select, SelectTrigger as BareTrigger } from '@ui-sdk/vue/select';
import { computed } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import CheckboxMark from '@/components/filters/checkbox-mark.vue';

const { filter, value, labels, labelId, popup, options } = defineProps<{
    filter: FilterOf<'TernaryFilter' | 'TrashedFilter' | 'SelectFilter'>;
    value: FilterValue | undefined;
    labels: Record<string, string>;
    labelId?: string;
    popup?: FilterPopup;
    options: FilterOption[];
}>();

const emit = defineEmits<{ change: [value: FilterValue | undefined] }>();

const t = useTranslator();
const all = placeholder(filter, t);
// As wide as its options rather than a small button.
const place = computed(() => (popup ? { align: 'start' as const, alignItemWithTrigger: false } : {}));
const isMultiple = computed(() => filter.component === 'SelectFilter' && filter.multiple === true);
const items = computed(() => [{ value: '', label: all }, ...options]);
// UI SDK marks a placeholder only when nothing is selected, and the choice that doesn't filter is selected, so the
// trigger takes the placeholder's tone itself while the table isn't filtered by it.
const triggerClass = computed(() => cn('w-full', value === undefined && 'text-muted-foreground'));
const summary = computed(() => chosenSummary(filter, value, labels, t));

const onSingleChange = (next: string | null) => emit('change', next || undefined);
const onMultipleChange = (next: string[] | null) => emit('change', next?.length ? next : undefined);
</script>

<template>
    <!-- The first choice doesn't filter, and neither does a `multiple` filter without a choice. -->
    <Select
        v-if="isMultiple"
        multiple
        :items="options"
        :placeholder="all"
        :value="toList(value)"
        :default-open="popup?.defaultOpen"
        @update:value="onMultipleChange"
        @update:open="popup?.onOpenChange"
        @open-change-complete="popup?.onOpenChangeComplete"
    >
        <BareTrigger v-if="popup" :aria-label="popup.label">
            <component :is="popup.trigger" />
        </BareTrigger>
        <SelectTrigger v-else :aria-labelledby="labelId" :class="triggerClass">
            <SelectValue>
                <span class="truncate">{{ summary }}</span>
            </SelectValue>
        </SelectTrigger>
        <SelectContent v-bind="place" :class="popup && 'w-auto min-w-48'">
            <SelectItem v-for="option in options" :key="option.value" :value="option.value" :class="CHECKBOX_ITEM">
                <CheckboxMark />
                {{ option.label }}
            </SelectItem>
        </SelectContent>
    </Select>
    <Select
        v-else
        :items="items"
        :placeholder="all"
        :value="typeof value === 'string' ? value : ''"
        :default-open="popup?.defaultOpen"
        @update:value="onSingleChange"
        @update:open="popup?.onOpenChange"
        @open-change-complete="popup?.onOpenChangeComplete"
    >
        <BareTrigger v-if="popup" :aria-label="popup.label">
            <component :is="popup.trigger" />
        </BareTrigger>
        <SelectTrigger v-else :aria-labelledby="labelId" :class="triggerClass">
            <SelectValue>
                <span class="truncate">{{ summary }}</span>
            </SelectValue>
        </SelectTrigger>
        <SelectContent v-bind="place" :class="popup && 'w-auto min-w-48'">
            <SelectItem v-for="item in items" :key="item.value" :value="item.value">
                {{ item.label }}
            </SelectItem>
        </SelectContent>
    </Select>
</template>
