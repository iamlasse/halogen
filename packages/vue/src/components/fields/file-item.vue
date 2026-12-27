<script setup lang="ts">
import type { FileUpload } from '@halogenhq/core';
import { DownloadIcon, ExternalLinkIcon } from '@lucide/vue';
import { computed, Fragment, h, useSlots, type VNode } from 'vue';
import Button from '@/components/ui/button.vue';
import { useTranslator } from '@/lib/i18n';
import SortableItem from '@/components/fields/sortable-item.vue';
import type { Item } from '@/components/fields/file-items';
import Thumbnail from '@/components/fields/file-thumbnail.vue';

const { item, layout, component } = defineProps<{
    item: Item;
    layout: string;
    component: FileUpload;
}>();

const t = useTranslator();
const slots = useSlots();

// The item's links: the file's download, and the record's open, as the field's shapes name them.
const links = (): VNode[] => {
    const nodes: VNode[] = [];
    if (component.downloadable && item.downloadUrl) {
        nodes.push(
            h(
                Button,
                {
                    variant: 'ghost',
                    size: 'icon-sm',
                    'aria-label': t('forms.fields.file_upload.download', { label: item.label }),
                },
                {
                    render: ({ props, children }: { props: Record<string, unknown>; children: VNode[] }) =>
                        h('a', { ...props, href: item.downloadUrl, download: item.label }, children),
                    default: () => h(DownloadIcon, { 'aria-hidden': 'true' }),
                },
            ),
        );
    }
    if (component.openable && item.url) {
        nodes.push(
            h(
                Button,
                {
                    variant: 'ghost',
                    size: 'icon-sm',
                    'aria-label': t('forms.fields.file_upload.open', { label: item.label }),
                },
                {
                    render: ({ props, children }: { props: Record<string, unknown>; children: VNode[] }) =>
                        h('a', { ...props, href: item.url, target: '_blank', rel: 'noopener noreferrer' }, children),
                    default: () => h(ExternalLinkIcon, { 'aria-hidden': 'true' }),
                },
            ),
        );
    }
    return nodes;
};

// The layout's content, drawn afresh on each render: a portrait's buttons sit on its corner, as a profile picture's
// editor puts them, rather than under it. Their tray is opaque over the picture, on the surface the field shows.
const body = (): VNode[] => {
    const tray = [...(slots.handle ? [slots.handle()] : []), ...links(), ...(slots.default ? slots.default() : [])];
    if (layout === 'avatar') {
        return [
            h(Thumbnail, { preview: item.preview, class: 'size-24 rounded-full' }),
            h('span', { class: 'sr-only' }, item.label),
            h(
                'div',
                {
                    class: 'absolute -end-1 -bottom-1 flex items-center rounded-lg border bg-card p-0.5 shadow-xs empty:hidden in-data-halogen-modal:bg-popover in-data-halogen-sheet:bg-popover',
                },
                tray,
            ),
        ];
    }
    if (layout === 'grid') {
        return [
            h(Thumbnail, { preview: item.preview, class: 'aspect-square size-auto w-full rounded-none' }),
            h(
                'div',
                { class: slots.handle ? 'flex items-center gap-1 p-1 ps-1' : 'flex items-center gap-1 p-1 ps-2' },
                [h('span', { class: 'min-w-0 flex-1 truncate text-sm' }, item.label), ...tray],
            ),
        ];
    }
    return [
        ...(slots.handle ? slots.handle() : []),
        h(Thumbnail, { preview: item.preview }),
        h('span', { class: 'min-w-0 flex-1 truncate text-sm' }, item.label),
        ...links(),
        ...(slots.default ? slots.default() : []),
    ];
};

// A node is a record of what mounted, so the body draws afresh on each render, in one fragment.
const draw = () => h(Fragment, null, body());

const row = computed(() =>
    layout === 'avatar'
        ? 'relative size-24 shrink-0'
        : layout === 'grid'
          ? 'flex min-w-0 flex-col overflow-hidden rounded-md border bg-background'
          : 'flex items-center gap-3 rounded-md border bg-background p-2',
);
</script>

<template>
    <!--
        With a #handle slot, an item of the field's sortable list; the default slot carries the item's own controls,
        such as the editor's and the remove's buttons.
    -->
    <SortableItem v-if="$slots.handle" :value="item.value" :class="row">
        <template #render="{ props, children }">
            <li v-bind="props">
                <component :is="children" />
            </li>
        </template>
        <component :is="draw()" />
    </SortableItem>
    <li v-else :class="row">
        <component :is="draw()" />
    </li>
</template>
