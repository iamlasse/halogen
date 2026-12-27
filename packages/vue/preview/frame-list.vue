<script setup lang="ts">
import type { ListScene } from '@halogenhq/conformance/scene';
import DataTable from '@/components/table/data-table.vue';
import type { FooterSummaries } from '@/components/table/data-table-summary';
import { listProps } from './frame-scene';
import { useListStandIn } from './list-stand-in';

// A list's frozen scene, drawn by the table's own root as the panel's page draws it: every ability and every action
// allowed, over the scene's records, reporting to a stand-in for the server (see `useListStandIn`) since the frame
// has none.
const { scene } = defineProps<{ scene: ListScene }>();

const { resource } = scene;
// What the scene adds to the page's props, some of which the scene's type doesn't name yet.
const props = scene.props;
const { can, recordActions, bulkActions, toolbarStates } = listProps(scene);
const { query, records, groups, source } = useListStandIn({
    resource,
    records: scene.records,
    props: scene.props as Record<string, unknown> | undefined,
});
const summaries = ((scene.props?.pageSummaries || scene.props?.allSummaries
    ? { page: scene.props.pageSummaries, all: scene.props.allSummaries }
    : null) ?? null) as FooterSummaries | null;
</script>

<template>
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
        :tab-counts="(scene.props?.tabCounts as never) ?? undefined"
        :filter-indicators="(props as Record<string, unknown> | undefined)?.filterIndicators as never"
        :search-capped="false"
        :url="`/admin/${resource.slug}`"
        :source="source"
    />
</template>
