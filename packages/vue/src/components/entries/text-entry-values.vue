<script setup lang="ts">
import type { TextEntry } from '@halogenhq/core';
import TextItem from '@/components/columns/text-item.vue';
import {
    FONT_FAMILIES,
    FONT_WEIGHTS,
    LINE_CLAMP,
    TEXT_SIZES,
    lines,
    type TextFormat,
} from '@/components/columns/text-format';
import { cn } from '@/lib/cn';

// The values of a text entry, as a text column's cell lays them out: rich content, a bulleted list, or the items
// separated by commas or lines. A timestamp without a `format` shows as a date and a time.
const { component, items, limited, more } = defineProps<{
    component: TextEntry;
    items: unknown[];
    limited: unknown[];
    more?: string;
}>();

const instant = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const type = cn(
    TEXT_SIZES[component.size ?? 'sm'],
    component.weight && FONT_WEIGHTS[component.weight],
    component.fontFamily && FONT_FAMILIES[component.fontFamily],
);

const unwrapped = component.wrap === false;
const clamp = component.lineClamp ? lines(component.lineClamp) : undefined;
// A single value that wraps cuts its lines; the other shapes keep them whole.
const clamped = !component.list && !component.badge && !unwrapped ? clamp : undefined;

function format(item: unknown): TextFormat {
    return {
        ...component,
        format: component.format ?? (typeof item === 'string' && instant.test(item) ? 'dateTime' : undefined),
    };
}
</script>

<template>
    <!-- The server rendered the Markdown, or took the HTML, and sanitized it with the rich editor's allow-list. -->
    <div
        v-if="component.html"
        class="rich-content min-w-0"
        :class="[type, clamp && LINE_CLAMP]"
        :style="clamp"
        v-html="String(items[0])"
    />
    <ul
        v-else-if="component.bulleted"
        :class="cn('flex list-disc flex-col gap-1 ps-5 marker:text-muted-foreground', type)"
    >
        <li v-for="(item, index) in limited" :key="index">
            <TextItem :format="format(item)" :item="item" last />
        </li>
        <li v-if="more" class="list-none">{{ more }}</li>
    </ul>
    <p
        v-else
        :class="
            cn(
                'min-w-0',
                unwrapped ? 'truncate' : 'break-words whitespace-pre-line',
                component.list ? 'flex flex-col items-start gap-1' : component.badge && 'flex flex-wrap gap-1',
                type,
                clamped && LINE_CLAMP,
            )
        "
        :style="clamped"
    >
        <TextItem
            v-for="(item, index) in limited"
            :key="index"
            :format="format(item)"
            :item="item"
            :last="!!component.list || index === limited.length - 1"
        />
        <span v-if="more" class="text-muted-foreground">{{ ' ' + more }}</span>
    </p>
</template>
