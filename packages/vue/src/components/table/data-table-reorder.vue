<script setup lang="ts">
import {
    afterVisits,
    keepPageOnRefusal,
    recordTitle,
    resourceCacheTag,
    withRecordOrder,
    type Resource,
    type ResourceRecord,
} from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import type { Row } from '@tanstack/vue-table';
import SortableHandle from '@/components/fields/sortable-handle.vue';
import SortableItem from '@/components/fields/sortable-item.vue';
import SortableList from '@/components/fields/sortable-list.vue';
import TableBody from '@/components/ui/table/table-body.vue';
import TableCell from '@/components/ui/table/table-cell.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import type { ListFeatures } from '@/lib/table-features';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';

type Records = { data: ResourceRecord[] };

// The list's rows once the user may move them: each with its handle, moved by a drag or by the handle's keys.
const { resource, base, rows, instructions } = defineProps<{
    resource: Resource;
    base: string;
    rows: Row<ListFeatures, ResourceRecord>[];
    // The id of the instructions every handle names.
    instructions: string;
}>();

const t = useTranslator();
const byKey = new Map(rows.map((row) => [row.id, row]));
const keyName = resource.recordRouteKeyName;
// One write at a time, so two quick drops can't land out of order.
const reorder = (keys: string[]) =>
    void afterVisits().then(() =>
        router.post(
            `${base}/reorderings`,
            { keys },
            {
                preserveScroll: true,
                preserveState: true,
                invalidateCacheTags: resourceCacheTag(resource.slug),
                optimistic: (props) =>
                    props.records ? { records: withRecordOrder(props.records as Records, keyName, keys) } : undefined,
                onHttpException: keepPageOnRefusal(t, toast),
            },
        ),
    );
const rowOf = (key: string) => byKey.get(key);
</script>

<template>
    <!-- The list's body is the sortable root, and each row an item. -->
    <SortableList :keys="rows.map((row) => row.id)" @reorder="reorder">
        <template #render="{ props }">
            <TableBody v-bind="props" />
        </template>
        <template #default="{ order }">
            <SortableItem v-for="key in order as string[]" :key="key" :value="key">
                <template #render="{ props }">
                    <TableRow
                        v-bind="props"
                        data-record-row=""
                        data-halogen-table-row=""
                        data-halogen-state="unselected"
                        class="h-row bg-card"
                    />
                </template>
                <TableCell data-halogen-table-cell="" class="w-10 pe-0">
                    <SortableHandle
                        :value="key"
                        :label="recordTitle(resource, rowOf(key)?.original ?? {})"
                        :instructions="instructions"
                    />
                </TableCell>
                <slot :row="rowOf(key)" />
            </SortableItem>
        </template>
    </SortableList>
</template>
