<script setup lang="ts">
import type { Resource, ResourceRecord } from '@halogenhq/core';
import type { FooterSummaries } from '@/components/table/data-table-summary';
import DataTable from '@/components/table/data-table.vue';
import { listProps } from './frame-scene';
import { useListStandIn } from './list-stand-in';

// One list over one scene of the corpus, drawn by the table's own root, reporting to a stand-in for the server
// (see `useListStandIn`).
const {
    name,
    resource,
    records: given,
    props: scene,
} = defineProps<{
    name: string;
    resource: Resource;
    records: ResourceRecord[];
    props?: Record<string, unknown>;
}>();

// Every ability and every action is allowed, as the frame's page hands them out.
const { can, recordActions, bulkActions, toolbarStates } = listProps({
    resource,
    records: given,
    props: scene as never,
});
const { query, records, groups, asked, source } = useListStandIn({ resource, records: given, props: scene });
const summaries =
    scene?.pageSummaries || scene?.allSummaries
        ? ({ page: scene.pageSummaries, all: scene.allSummaries } as unknown as FooterSummaries)
        : null;
</script>

<template>
    <section :data-scene="name" :data-asked="asked" class="min-w-0">
        <p class="mb-2 text-xs text-muted-foreground">{{ name }} — asked: {{ asked || 'nothing yet' }}</p>
        <DataTable
            :resource="resource"
            :records="records"
            :can="can"
            :record-actions="recordActions"
            :bulk-actions="bulkActions"
            :toolbar-states="toolbarStates"
            :header-actions="resource.table.headerActions"
            :query="query"
            :groups="groups"
            :summaries="summaries"
            :tab-counts="(scene?.tabCounts as never) ?? undefined"
            :filter-indicators="(scene?.filterIndicators as never) ?? undefined"
            :search-capped="false"
            :can-create="true"
            :url="`/admin/${resource.slug}`"
            :source="source"
        />
    </section>
</template>
