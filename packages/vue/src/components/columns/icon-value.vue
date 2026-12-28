<script setup lang="ts">
import { CircleCheckIcon, CircleXIcon } from '@lucide/vue';
import { colorClass, forValue, isBlank, type CellState } from '@halogenhq/core';
import { computed } from 'vue';
import Icon from '@/components/icon.vue';
import Placeholder from '@/components/columns/placeholder.vue';
import { SIZES, type IconFormat } from '@/components/columns/icon-format';
import Tip from '@/components/patterns/tip.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

const { format, value, placeholder, own } = defineProps<{
    format: IconFormat;
    value: unknown;
    placeholder?: string | null;
    // What the record's row carries for the cell, which gives the value an icon and a color of its own first.
    own?: CellState;
}>();

const t = useTranslator();

// The icon is named by its value's label, or else by yes or no for a boolean and by the value itself.
const named = computed(() => forValue(format.labels, value)?.label);

const showsPlaceholder = computed(() =>
    format.boolean ? typeof value !== 'boolean' : isBlank(value) || !iconName.value,
);

const iconName = computed(() => {
    if (own?.icon) return own.icon;
    if (format.boolean) return typeof value === 'boolean' ? (value ? format.trueIcon : format.falseIcon) : undefined;
    return forValue(format.icons, value)?.icon;
});

// The drawing that a boolean without a name of its own shows.
const fallback = computed(() =>
    format.boolean && !iconName.value && typeof value === 'boolean' ? (value ? CircleCheckIcon : CircleXIcon) : null,
);

const tone = computed(() => {
    if (own?.color) return own.color;
    if (format.boolean && typeof value === 'boolean')
        return value ? (format.trueColor ?? 'success') : (format.falseColor ?? 'gray');
    return forValue(format.colors, value)?.color;
});

const iconClass = computed(() => cn(SIZES[format.size ?? 'lg'], tone.value && colorClass(tone.value, 'text')));

const label = computed(() => {
    if (named.value !== undefined) return named.value;
    if (format.boolean && typeof value === 'boolean') return t(value ? 'values.true' : 'values.false');
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
});

// The text that shows beside the icon, in its tooltip when it doesn't: a boolean's yes or no, where the entry names
// them as a label would.
const shown = computed(() => (format.boolean ? (format.labelBooleans ? label.value : named.value) : named.value));

// None when the text beside the icon names it.
const aria = (hidden: boolean) => (hidden ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label.value });
</script>

<template>
    <Placeholder v-if="showsPlaceholder" :text="placeholder" />
    <Tip
        v-else-if="shown !== undefined && format.iconOnly"
        type="label"
        :text="shown"
        class="inline-flex cursor-default rounded-sm"
    >
        <!-- An icon alone names the value, inside its tooltip's trigger as outside it. The trigger is the focusable
             span react renders for it (icon-column's tabIndex 0, which the focus needs to show the tip). -->
        <template #trigger="{ props, class: triggerClass }">
            <span v-bind="props" :class="triggerClass" tabindex="0">
                <Icon v-if="iconName" :name="iconName" :class="iconClass" v-bind="aria(false)" />
                <component :is="fallback" v-else-if="fallback" :class="iconClass" v-bind="aria(false)" />
            </span>
        </template>
    </Tip>
    <span v-else-if="shown !== undefined" class="inline-flex items-center gap-1.5">
        <Icon v-if="iconName" :name="iconName" :class="iconClass" aria-hidden="true" />
        <component :is="fallback" v-else-if="fallback" :class="iconClass" aria-hidden="true" />
        <span>{{ shown }}</span>
    </span>
    <Icon v-else-if="iconName" :name="iconName" :class="iconClass" v-bind="aria(false)" />
    <component :is="fallback" v-else-if="fallback" :class="iconClass" v-bind="aria(false)" />
</template>
