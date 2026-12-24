<script setup lang="ts">
import { formatDate } from '@halogenhq/core/formatted-date';
import { colorClass, formatNumber, forValue, limitWords, trimEnd } from '@halogenhq/core';
import { computed } from 'vue';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useLanguage, useTranslator } from '@/lib/i18n';
import StatusBadge from '@/components/patterns/status-badge.vue';
import type { TextFormat } from '@/components/columns/text-format';

const { format, item, last } = defineProps<{
    format: TextFormat;
    item: unknown;
    last: boolean;
}>();

const t = useTranslator();
const timeZone = useTimeZone();
const locale = useFormattingLocale();
const language = useLanguage();

// shortcut: a `since` value shows its raw text until the live records' context ports with the table (P8).
const tone = computed(() => forValue(format.colors, item)?.color ?? format.color ?? undefined);

const text = computed(() => {
    const label = forValue(format.labels, item)?.label;
    if (label !== undefined) return label;
    // shortcut: a value's code shows raw until the contract's nameOf and core's codes module graduate; the language
    // stays for them.
    void format;
    void language;
    if (typeof item === 'boolean') return t(item ? 'values.true' : 'values.false');
    const number = format.numeric && formatNumber(item, { locale: locale.value, ...format.numeric });
    if (number) return number;
    if (date.value) return date.value.text;
    return valueText(item);
});

const date = computed(() =>
    format.format && typeof item === 'string'
        ? formatDate(item, {
              format: format.format,
              locale: locale.value,
              timeZone: format.timezone ?? timeZone.value,
              dateStyle: format.dateStyle ?? undefined,
              timeStyle: format.timeStyle ?? undefined,
          })
        : null,
);

const cut = computed(() => {
    const kept = format.words ? limitWords(text.value, format.words).text : text.value;
    const characters = Array.from(kept);
    return format.limit && characters.length > format.limit
        ? `${trimEnd(characters.slice(0, format.limit).join(''))}…`
        : kept;
});

function valueText(value: unknown) {
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
}
</script>

<template>
    <StatusBadge v-if="format.badge" :color="tone ?? 'gray'">
        {{ cut }}
    </StatusBadge>
    <time v-else-if="date" :datetime="date.machine" :title="format.format === 'dateTime' ? undefined : date.full">
        {{ date.text }}
    </time>
    <span v-else :class="tone && colorClass(tone, 'text')" :title="cut !== text ? text : undefined">
        {{ cut }}{{ !last ? ', ' : '' }}
    </span>
</template>
