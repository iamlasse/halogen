<script setup lang="ts">
import { cellState, colorClass, isBlank, splitList, type ResourceRecord, type TextColumn } from '@halogenhq/core';
import { formatDate } from '@halogenhq/core/formatted-date';
import { fallbackLocale } from '@halogenhq/core/content-locales';
import { awaitsLazyState } from '@halogenhq/core/table';
import { CopyIcon } from '@lucide/vue';
import { computed, h, ref, type VNode } from 'vue';
import type { ColumnCellProps, RowLinkWrapper } from '@/components/columns/column-cell';
import CutText from '@/components/columns/cut-text.vue';
import LazyPlaceholder from '@/components/columns/lazy-placeholder.vue';
import Placeholder from '@/components/columns/placeholder.vue';
import { useRecords } from '@/components/columns/records-context';
import {
    CELL_DESCRIPTION,
    CELL_ITEMS,
    FONT_FAMILIES,
    FONT_WEIGHTS,
    LINE_CLAMP,
    TEXT_SIZES,
    lines,
    valueText,
    type TextFormat,
} from '@/components/columns/text-format';
import TextItem from '@/components/columns/text-item.vue';
import Icon from '@/components/icon.vue';
import FallbackLocale from '@/components/patterns/fallback-locale.vue';
import Tip from '@/components/patterns/tip.vue';
import Button from '@/components/ui/button.vue';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/cn';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// A `truncate` cell, such as a table's title, keeps its value and description to one line each.
const {
    column,
    value,
    record,
    link,
    truncate = false,
} = defineProps<ColumnCellProps<TextColumn> & { link?: RowLinkWrapper; truncate?: boolean }>();

const t = useTranslator();
const timeZone = useTimeZone();
const locale = useFormattingLocale();
const records = useRecords();
const expanded = ref(false);

const state = computed(() => (isBlank(value) ? column.default : value));
const own = computed(() => cellState(record, column.name));
const items = computed(() =>
    typeof state.value === 'string' && column.separator
        ? splitList(state.value, column.separator)
        : Array.isArray(state.value)
          ? state.value
          : [state.value],
);
const limited = computed(() =>
    column.limitList && !expanded.value ? items.value.slice(0, column.limitList) : items.value,
);
const hidden = computed(() => (column.limitList ? items.value.length - column.limitList : 0));
const descriptionValue = computed(
    () => own.value?.description ?? (column.description ? record[column.description] : undefined),
);
const icon = computed(() => own.value?.icon ?? column.icon);
// A state of the cell's own recolours what it shows, without the column's own colours.
const format = computed<TextFormat>(() =>
    own.value?.color ? { ...column, colors: [], color: own.value.color } : column,
);
// How long ago a moment was counts again as a response brings the records.
const dateTooltip = computed(() => {
    if (!column.dateTooltip || typeof state.value !== 'string') return undefined;
    if (column.dateTooltip === 'since') void records.value;
    return formatDate(state.value, {
        format: column.dateTooltip,
        locale: locale.value,
        timeZone: column.timezone ?? timeZone.value,
        dateStyle: column.dateStyle ?? undefined,
        timeStyle: column.timeStyle ?? undefined,
    })?.text;
});
const tooltip = computed(() => own.value?.tooltip ?? column.tooltip ?? dateTooltip.value);
const type = computed(() =>
    cn(
        column.size && TEXT_SIZES[column.size],
        column.weight && FONT_WEIGHTS[column.weight],
        column.fontFamily && FONT_FAMILIES[column.fontFamily],
    ),
);
const fallback = computed(() => fallbackLocale(record, column.name));

const more = (): VNode | null =>
    hidden.value > 0 && !column.expandableLimitedList
        ? h('span', { class: 'text-muted-foreground' }, t('table.list.more', { count: hidden.value }))
        : null;

// The cell's tree, drawn afresh on each render. A Vue node is a record of what mounted (its element, its instance),
// not a description of what to mount: one kept from an earlier render cannot mount again, as one can that a tip's
// opening or a line's cutting takes away and brings back. So every node is made here, as the template makes its own,
// and each slot's function makes its own too when something calls it. What a slot gives back is also what it closed
// over, so each step hands the next a name of its own, never one a later step rebinding would turn back on itself.
const itemsOf = (): (VNode | null)[] => [
    ...limited.value.map((item, index) =>
        h(TextItem, {
            key: index,
            format: format.value,
            item,
            last: column.list || index === limited.value.length - 1,
        }),
    ),
    more(),
];

const drawValue = (): VNode => {
    const clamp = column.lineClamp ? lines(column.lineClamp) : undefined;
    if (column.html) {
        // The server rendered the Markdown, or took the HTML, and sanitized it with the rich editor's allow-list.
        return h('div', {
            class: cn('rich-content whitespace-normal', type.value, clamp && LINE_CLAMP),
            style: clamp,
            innerHTML: String(state.value),
        });
    }
    if (column.bulleted) {
        return h('ul', { class: cn('flex list-disc flex-col gap-1 ps-5 marker:text-muted-foreground', type.value) }, [
            ...limited.value.map((item) => h('li', [h(TextItem, { format: format.value, item, last: true })])),
            ...(more() ? [h('li', { class: 'list-none' }, [more()!])] : []),
        ]);
    }
    // Wrapped text flows as lines, which `lineClamp` counts, rather than as a row of boxes, and so does cut text,
    // whose last line the ellipsis ends.
    const layout = column.list
        ? cn('flex flex-col gap-1', CELL_ITEMS)
        : column.wrap
          ? 'block whitespace-normal break-words'
          : truncate
            ? 'block truncate'
            : 'inline-flex flex-wrap items-center gap-1';
    return truncate && !tooltip.value && layout === 'block truncate'
        ? h(CutText, { class: type.value }, () => itemsOf())
        : h(
              'span',
              {
                  class: cn(layout, type.value, column.wrap && clamp && LINE_CLAMP),
                  style: column.wrap ? clamp : undefined,
              },
              itemsOf(),
          );
};

const drawWithLocale = (): VNode =>
    fallback.value
        ? h('span', { class: 'inline-flex max-w-full items-center gap-1.5' }, [
              drawValue(),
              h(FallbackLocale, { locale: fallback.value }),
          ])
        : drawValue();

const drawContent = (): VNode => {
    if (!tooltip.value) return drawWithLocale();
    // Inside the row's link, the value itself shows the tooltip, since a link holds no button. Its line is shorter
    // than a target, which core's hit area makes up: 24 px with a mouse, 44 px on a coarse pointer.
    const tip = {
        text: tooltip.value,
        class: cn('relative hit-area cursor-default text-start', truncate && 'block max-w-full'),
    };
    return link
        ? h(Tip, tip, {
              trigger: (scope: { props: Record<string, unknown> }) => h('span', scope.props, [drawWithLocale()]),
          })
        : h(Tip, tip, { default: drawWithLocale });
};

const drawDescription = (): VNode | null =>
    isBlank(descriptionValue.value)
        ? null
        : h(
              'span',
              {
                  'data-cell-description': '',
                  class: cn('text-xs text-muted-foreground', truncate ? 'truncate' : CELL_DESCRIPTION),
              },
              valueText(descriptionValue.value),
          );

const drawExpand = (): VNode | null =>
    hidden.value > 0 && column.expandableLimitedList
        ? h(
              Button,
              {
                  variant: 'link',
                  size: 'xs',
                  class: 'h-auto px-0 text-primary-text link-underline',
                  'aria-expanded': expanded.value,
                  onClick: () => (expanded.value = !expanded.value),
              },
              () => (expanded.value ? t('table.list.show_less') : t('table.list.show_more', { count: hidden.value })),
          )
        : null;

// The value, wrapped in the row's link where the column holds it, with its description and its way to see more.
const drawBlock = (): VNode =>
    h('span', { class: cn('inline-flex flex-col', CELL_ITEMS, truncate && 'min-w-0 *:max-w-full') }, [
        link ? link(drawContent()) : drawContent(),
        drawDescription(),
        drawExpand(),
    ]);

const copy = () => void copyText(items.value.map(valueText).join(', '), t);

// A value's place when it is empty sits in the row's link too, as the value would: the row keeps its one link, whatever
// its title column shows.
const drawEmpty = (): VNode => {
    const drawn = h(Placeholder, { text: column.placeholder });
    return link ? link(drawn) : drawn;
};
</script>

<template>
    <LazyPlaceholder v-if="awaitsLazyState(column, record)" :label="column.label" />
    <component :is="drawEmpty()" v-else-if="isBlank(state)" />
    <span v-else :class="cn('inline-flex items-center gap-1.5', truncate && 'max-w-full')">
        <span v-if="icon" :class="cn('inline-flex items-baseline gap-1.5', truncate && 'min-w-0')">
            <!-- The text sets the value's baseline, which the icon before it would set at its bottom edge. -->
            <Icon :name="icon" class="size-4 shrink-0 self-center text-muted-foreground" aria-hidden="true" />
            <component :is="drawBlock()" />
        </span>
        <component :is="drawBlock()" v-else />
        <Button
            v-if="column.copyable"
            variant="ghost"
            size="icon-xs"
            :aria-label="t('table.copy', { label: column.label })"
            @click="copy"
        >
            <CopyIcon />
        </Button>
    </span>
</template>
