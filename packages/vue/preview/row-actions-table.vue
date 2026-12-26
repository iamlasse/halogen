<script setup lang="ts">
import type { Action, ActionItem, RecordActionState, Resource, ResourceRecord } from '@halogenhq/core';
import type { RunOptions } from '@halogenhq/core/action-run';
import type { StyleValue } from 'vue';
import { type RowSlots, type SelectedRecords } from '@/components/actions/record-actions';
import RowActions from '@/components/actions/row-actions.vue';

// A list's rows, each with its actions at its end.
defineProps<{
    resource: Resource;
    items: ActionItem[];
    // Each record's, by its key.
    states: Record<string, Record<string, RecordActionState>>;
    records: ResourceRecord[];
    // Whether a row opens its record, which sends the built-in Edit and View to the trailing menu.
    rowsOpenRecords: boolean;
    runner: {
        run: (action: Action, url: string, trigger: HTMLElement | null, options?: RunOptions) => void;
        running: string | null;
    };
    cell: StyleValue;
    selected?: SelectedRecords;
    slots: RowSlots;
    // The slots that any row of the page fills, which every row keeps room for.
    reserved: { primary: boolean; menu: boolean };
}>();

const keyOf = (record: ResourceRecord, resource: Resource) => String(record[resource.recordRouteKeyName]);
</script>

<template>
    <!-- A list's grid carries its density, which is compact unless the viewer changes it. -->
    <table data-halogen-density="compact" style="border-collapse: collapse">
        <tbody>
            <tr v-for="record in records" :key="keyOf(record, resource)" :data-row="keyOf(record, resource)">
                <td :style="cell">{{ record[resource.recordTitleAttribute ?? resource.recordRouteKeyName] }}</td>
                <td :style="cell" data-halogen-row-actions="">
                    <RowActions
                        :items="items"
                        :states="states[keyOf(record, resource)] ?? {}"
                        :resource="resource"
                        :record="record"
                        :record-url="`/admin/posts/${encodeURIComponent(keyOf(record, resource))}`"
                        :runner="runner"
                        :selected="selected"
                        view="link"
                        :slots="slots"
                        :reserved="reserved"
                    />
                </td>
            </tr>
        </tbody>
    </table>
</template>
