<script setup lang="ts">
import { colorClass, splitList, type TextEntry } from '@halogenhq/core';
import { isBlank } from '@halogenhq/core/table';
import { formatDate } from '@halogenhq/core/formatted-date';
import { computed, ref } from 'vue';
import Icon from '@/components/icon.vue';
import TextEntryValues from '@/components/entries/text-entry-values.vue';
import Button from '@/components/ui/button.vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// Formats a value as a text column does, in the page's foreground. A timestamp without a `format` shows as a date and
// a time.
const { component, value } = defineProps<{ component: TextEntry; value: unknown }>();

const t = useTranslator();
const timeZone = useTimeZone();
const locale = useFormattingLocale();

const expanded = ref(false);

const items = computed(() =>
    (typeof value === 'string' && component.separator
        ? splitList(value, component.separator)
        : Array.isArray(value)
          ? value
          : [value]
    ).filter((item) => !isBlank(item)),
);

const limited = computed(() =>
    component.limitList && !expanded.value ? items.value.slice(0, component.limitList) : items.value,
);
const hidden = computed(() => (component.limitList ? items.value.length - component.limitList : 0));
const more = computed(() =>
    hidden.value > 0 && !component.expandableLimitedList ? t('table.list.more', { count: hidden.value }) : undefined,
);

// The moment that the value's own tooltip names, where the first item is a timestamp.
const dateTooltip = computed(() => {
    const moment = component.dateTooltip && typeof items.value[0] === 'string' ? items.value[0] : undefined;
    return moment
        ? formatDate(moment, {
              format: component.dateTooltip!,
              locale: locale.value,
              timeZone: component.timezone ?? timeZone.value,
              dateStyle: component.dateStyle ?? undefined,
              timeStyle: component.timeStyle ?? undefined,
          })?.text
        : undefined;
});

const iconClass = cn(
    'mt-0.5 size-4 shrink-0',
    component.iconColor ? colorClass(component.iconColor, 'text') : 'text-muted-foreground',
);
const after = component.iconPosition === 'after';
</script>

<template>
    <p v-if="!items.length" class="text-sm text-muted-foreground">{{ component.placeholder ?? '—' }}</p>
    <div v-else class="flex min-w-0 flex-col items-start gap-1">
        <div class="flex max-w-full min-w-0 items-start gap-1.5 text-foreground">
            <Icon v-if="component.icon && !after" :name="component.icon" :class="iconClass" aria-hidden="true" />
            <Tooltip v-if="dateTooltip && !component.tooltip">
                <TooltipTrigger class="min-w-0 cursor-default text-start">
                    <TextEntryValues :component :items :limited :more />
                </TooltipTrigger>
                <TooltipContent>{{ dateTooltip }}</TooltipContent>
            </Tooltip>
            <TextEntryValues v-else :component :items :limited :more />
            <Icon v-if="component.icon && after" :name="component.icon" :class="iconClass" aria-hidden="true" />
        </div>
        <Button
            v-if="hidden > 0 && component.expandableLimitedList"
            variant="link"
            size="xs"
            class="h-auto px-0 text-primary-text link-underline"
            :aria-expanded="expanded"
            @click="expanded = !expanded"
        >
            {{ expanded ? t('table.list.show_less') : t('table.list.show_more', { count: hidden }) }}
        </Button>
    </div>
</template>
