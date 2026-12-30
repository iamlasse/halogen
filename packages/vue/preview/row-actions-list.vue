<script setup lang="ts">
import type { Action, ActionItem, RecordActionState, Resource, ResourceRecord } from '@halogenhq/core';
import type { RunOptions } from '@halogenhq/core/action-run';
import { computed, type StyleValue } from 'vue';
import { rowSlots, type RowSlots } from '@halogenhq/core/action-items';
import { actionsOf } from '@halogenhq/core/action-run';
import RowActionsTable from './row-actions-table.vue';
import { menusOf, SharedMenus } from '@/components/actions/action-group-menu';
import { RowMenuItems } from '@/components/actions/record-actions';

// Whether an action's state came on the wire, which is what puts it in a row.
const isShown = (item: ActionItem, states: Record<string, RecordActionState>) =>
    actionsOf([item]).some((action) => !!states[action.name]);

// One list's rows, each with its actions, sharing one menu per group, as the table's rows do.
const {
    name,
    resource,
    items,
    states,
    records,
    rowsOpenRecords = true,
    // Whether the rows share their menus, as a table's do; alone, a group renders its own.
    shared = true,
    runner,
    card,
    cell,
} = defineProps<{
    name: string;
    resource: Resource;
    items: ActionItem[];
    // Each record's, by its key.
    states: Record<string, Record<string, RecordActionState>>;
    records: ResourceRecord[];
    // Whether a row opens its record, which sends the built-in Edit and View to the trailing menu.
    rowsOpenRecords?: boolean;
    shared?: boolean;
    runner: {
        run: (action: Action, url: string, trigger: HTMLElement | null, options?: RunOptions) => void;
        running: string | null;
    };
    card: StyleValue;
    cell: StyleValue;
}>();

const keyOf = (record: ResourceRecord) => String(record[resource.recordRouteKeyName]);
const recordOf = (row: string) => records.find((record) => keyOf(record) === row);

// The slots that any row of the page fills, which every row keeps room for, so that they line up.
const slots = computed<RowSlots>(() => rowSlots(items, rowsOpenRecords));
const fills = (item: ActionItem | undefined, record: ResourceRecord) =>
    !!item && isShown(item, states[keyOf(record)] ?? {});
const reserved = computed(() => ({
    primary: records.some((record) => fills(slots.value.primary, record)),
    menu: records.some((record) => fills(slots.value.menu, record)),
}));

const menus = computed(() => items.flatMap(menusOf));

const runOf = (record: ResourceRecord) => ({
    items,
    states: states[keyOf(record)] ?? {},
    resource,
    record,
    recordUrl: `/admin/posts/${encodeURIComponent(keyOf(record))}`,
    runner,
});
</script>

<template>
    <section :style="card" :data-scene="name">
        <p style="font-size: 0.75rem; color: var(--muted-foreground); margin-bottom: 0.5rem">{{ name }}</p>
        <div style="overflow-x: auto">
            <!-- Alone, each menu renders its own content, in the place a joined group names. -->
            <SharedMenus v-if="shared" :groups="menus">
                <RowActionsTable
                    :resource="resource"
                    :items="items"
                    :states="states"
                    :records="records"
                    :rows-open-records="rowsOpenRecords"
                    :runner="runner"
                    :cell="cell"
                    :slots="slots"
                    :reserved="reserved"
                />
                <template #items="{ group, target }">
                    <RowMenuItems
                        v-if="recordOf(target.row)"
                        v-bind="runOf(recordOf(target.row)!)"
                        :group="group"
                        :trigger="target.trigger"
                    />
                </template>
            </SharedMenus>
            <RowActionsTable
                v-else
                :resource="resource"
                :items="items"
                :states="states"
                :records="records"
                :rows-open-records="rowsOpenRecords"
                :runner="runner"
                :cell="cell"
                :slots="slots"
                :reserved="reserved"
            />
        </div>
    </section>
</template>
