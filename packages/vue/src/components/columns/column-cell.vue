<script lang="ts">
import type { Column, CustomColumn } from '@halogenhq/core';
import { isBuiltinColumn } from '@halogenhq/core';
import { awaitsLazyState, isCustomColumn } from '@halogenhq/core/table';
import { defineAsyncComponent, type Component } from 'vue';

// The controls load with the first table that edits its cells, and a bar holds their place meanwhile.
const EditableCell: Component = defineAsyncComponent(() => import('@/components/columns/editable-cell.vue'));
</script>

<script setup lang="ts">
import { cellState, isBlank } from '@halogenhq/core';
import { computed, h, type VNode } from 'vue';
import type { CellEdit } from '@/components/columns/cell-write';
import type { ColumnCellProps, RowLinkWrapper } from '@/components/columns/column-cell';
import ColorColumnCell from '@/components/columns/color-column.vue';
import IconColumnCell from '@/components/columns/icon-column.vue';
import LazyPlaceholder from '@/components/columns/lazy-placeholder.vue';
import ImageColumnCell from '@/components/columns/image-column.vue';
import { CELL_DESCRIPTION, CELL_ITEMS, valueText } from '@/components/columns/text-format';
import TextColumnCell from '@/components/columns/text-column.vue';
import HostComponent from '@/components/host-component.vue';
import Tip from '@/components/patterns/tip.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import Suspense from '@/components/suspense.vue';
import { cn } from '@/lib/cn';

// A column's cell: a schema column's own, a host's, or one a control lets the user change. `link` wraps a text cell's
// value, which its description and buttons stay out of, and any other cell whole.
const { column, value, record, link, edit, truncate } = defineProps<
    Omit<ColumnCellProps<Column>, 'write'> & {
        link?: RowLinkWrapper;
        edit?: CellEdit | null;
        truncate?: boolean;
    }
>();

// A column of no built-in kind draws as text, by what a text column needs of it.
const asText = computed(() => {
    const { name, label, sortable, searchable, toggleable } = column;
    return { name, label, sortable, searchable, toggleable };
});

// The three cells drawn whole in the row's link, where the column holds it. Typed as what `h` takes: each one's own
// props, over the column's kind, are more than the checker will put together in a call.
const Icon = IconColumnCell as unknown as Component;
const Image = ImageColumnCell as unknown as Component;
const Color = ColorColumnCell as unknown as Component;

const whole = (draw: () => VNode): VNode => (link ? link(draw()) : draw());

const CELL = 'relative hit-area cursor-default text-start';

// A host's column. Its own state, which the server gives the row, may bring a tooltip and a description.
const drawHost = (): VNode => {
    const host = column as CustomColumn;
    if (awaitsLazyState(host, record)) return h(LazyPlaceholder, { label: host.label });
    const own = cellState(record, host.name);
    const tooltip = own?.tooltip ?? host.tooltip;
    const description = own?.description ?? (host.description ? record[host.description] : undefined);
    const drawn = h(HostComponent, { name: host.component, props: { column: host, value, record } });
    const withTip = tooltip ? h(Tip, { text: tooltip, class: CELL }, { default: () => drawn }) : drawn;
    const wrapped = link ? link(withTip) : withTip;
    if (isBlank(description)) return wrapped;
    return h('span', { class: cn('inline-flex flex-col', CELL_ITEMS) }, [
        wrapped,
        h(
            'span',
            { 'data-cell-description': '', class: cn('text-xs text-muted-foreground', CELL_DESCRIPTION) },
            valueText(description),
        ),
    ]);
};
</script>

<template>
    <component :is="drawHost()" v-if="isCustomColumn(column)" />
    <TextColumnCell v-else-if="!isBuiltinColumn(column)" :column="asText" :value :record :link :truncate />
    <TextColumnCell v-else-if="column.component === 'TextColumn'" :column :value :record :link :truncate />
    <component
        :is="whole(() => h(Icon, { column, value, record, linked: !!link }))"
        v-else-if="column.component === 'IconColumn'"
    />
    <component :is="whole(() => h(Image, { column, value, record }))" v-else-if="column.component === 'ImageColumn'" />
    <component :is="whole(() => h(Color, { column, value, record }))" v-else-if="column.component === 'ColorColumn'" />
    <!-- The controls load with the first table that edits its cells, and a bar holds their place meanwhile. -->
    <Suspense v-else>
        <template #fallback>
            <Skeleton aria-hidden="true" class="h-control-sm w-16" />
        </template>
        <EditableCell :column :value :record :edit />
    </Suspense>
</template>
