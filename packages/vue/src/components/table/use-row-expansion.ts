import { recordTitle, type Resource, type ResourceRecord } from '@halogenhq/core';
import { defineAsyncComponent, h, useId, ref, type Component, type VNode } from 'vue';
import Suspense from '@/components/suspense.vue';
import type { Drawn, RowState } from '@/components/table/data-table-cells';

// A row's expansion, with the entries it shows, loads as it first shows.
const RowExpansion: Component = defineAsyncComponent(() => import('@/components/table/row-expansion.vue'));
const ExpandToggle: Component = defineAsyncComponent(() => import('@/components/table/expand-toggle.vue'));

export type Options = {
    resource: Resource;
    base: string;
    embedded: boolean;
    // Draws a row's expansion from the row's own data, as the Activity page does, rather than the table's infolist.
    renderExpansion?: (record: ResourceRecord) => Drawn;
};

// The rows that show their expansion, which loads as a prop of the list's page, so that an embedded table has none.
export function useRowExpansion({ resource, base, embedded, renderExpansion }: Options) {
    const tableId = useId();
    const infolist = embedded ? undefined : (resource.table.expansion ?? undefined);
    const expands = !!infolist || !!renderExpansion;
    const single = !!resource.table.expandSingle;
    const expanded = ref<Record<string, boolean>>({});
    const toggleExpanded = (rowKey: string) => {
        const current = expanded.value;
        expanded.value = current[rowKey]
            ? Object.fromEntries(Object.entries(current).filter(([shown]) => shown !== rowKey))
            : single
              ? { [rowKey]: true }
              : { ...current, [rowKey]: true };
    };
    const expansionId = (rowKey: string) => `${tableId}-expansion-${encodeURIComponent(rowKey)}`;
    const title = (record: ResourceRecord) => recordTitle(resource, record);

    return {
        expands,
        expanded,
        toggleExpanded,
        // `inline` on a card's first line, which its triggers keep to. Drawn afresh on each call.
        expandToggle: ({ key, record, expanded: open }: RowState, inline?: boolean): VNode =>
            h(Suspense, null, {
                default: () =>
                    h(ExpandToggle, {
                        expanded: open,
                        controls: expansionId(key),
                        title: title(record),
                        inline,
                        onToggle: () => toggleExpanded(key),
                    }),
            }),
        expansion: ({ key, record, expanded: open }: RowState): VNode | null => {
            if (!open) return null;
            if (renderExpansion) return h('div', { id: expansionId(key) }, [renderExpansion(record)]);
            if (!infolist) return null;
            return h(Suspense, null, {
                default: () =>
                    h(RowExpansion, {
                        id: expansionId(key),
                        infolist,
                        url: base,
                        recordKey: key,
                        title: title(record),
                    }),
            });
        },
    };
}
