<script setup lang="ts">
import { formatDate } from '@halogenhq/core/formatted-date';
import { colorClass, formatNumber, forValue, limitWords, trimEnd } from '@halogenhq/core';
import { computed, createTextVNode, h, type VNode } from 'vue';
import { useRecords } from '@/components/columns/records-context';
import type { TextFormat } from '@/components/columns/text-format';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';
import StatusBadge from '@/components/patterns/status-badge.vue';

// A value as a text column's cell writes it: its label or its text, cut by the format's limits, a boolean as its word,
// a number as the locale writes it, or a date as its time element. A badge holds the value in its tone; anything else
// sits in a span of its tone, with a comma after it while more follow.
const { format, item, last } = defineProps<{
    format: TextFormat;
    item: unknown;
    last: boolean;
}>();

const t = useTranslator();
const timeZone = useTimeZone();
const locale = useFormattingLocale();
const records = useRecords();

const tone = computed(() => forValue(format.colors, item)?.color ?? format.color ?? undefined);

const label = computed(() => forValue(format.labels, item)?.label);
const number = computed(() =>
    format.numeric ? formatNumber(item, { locale: locale.value, ...format.numeric }) : null,
);
const date = computed(() => {
    // How long ago a moment was counts again as a response brings the records.
    if (format.format === 'since') void records.value;
    return (
        format.format &&
        typeof item === 'string' &&
        formatDate(item, {
            format: format.format,
            locale: locale.value,
            timeZone: format.timezone ?? timeZone.value,
            dateStyle: format.dateStyle ?? undefined,
            timeStyle: format.timeStyle ?? undefined,
        })
    );
});

// A text cut by the format's limits keeps its whole self as its title. A value is always a node: `component :is` reads a
// string as a tag's name.
function cut(text: string): VNode {
    const kept = format.words ? limitWords(text, format.words).text : text;
    const characters = Array.from(kept);
    const shown =
        format.limit && characters.length > format.limit
            ? `${trimEnd(characters.slice(0, format.limit).join(''))}…`
            : kept;
    return shown === text ? createTextVNode(text) : h('span', { title: text }, shown);
}

function valueText(value: unknown) {
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

const formatted = computed((): VNode => {
    if (label.value !== undefined) return cut(label.value);
    if (typeof item === 'boolean') return createTextVNode(t(item ? 'values.true' : 'values.false'));
    if (number.value) return createTextVNode(number.value);
    if (date.value) {
        return h(
            'time',
            { datetime: date.value.machine, title: format.format === 'dateTime' ? undefined : date.value.full },
            date.value.text,
        );
    }
    return cut(valueText(item));
});
</script>

<template>
    <StatusBadge v-if="format.badge" :color="tone ?? 'gray'">
        {{ format.prefix }}<component :is="formatted" />{{ format.suffix }}
    </StatusBadge>
    <span v-else :class="tone && colorClass(tone, 'text')">
        {{ format.prefix }}<component :is="formatted" />{{ format.suffix }}{{ !last ? ', ' : '' }}
    </span>
</template>
