<script setup lang="ts">
import type { Column, RecordGroup, Resource } from '@halogenhq/core';
import { groupId } from '@halogenhq/core/table';
import DataTableCards from '@/components/table/data-table-cards.vue';
import SelectCardsPage from '@/components/table/select-cards-page.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import { SKELETON_ROWS } from '@/components/table/data-table-grid';
import { GroupTitle, type GroupProps } from '@/components/table/group-title';
import type { Runs } from '@/components/table/use-list-table';
import type { RowStateOf } from '@/components/table/use-rows-context';
import { useTranslator } from '@/lib/i18n';

// A list's records as cards, on a phone or for a columns layout, in place of the table's rows. React loads the
// pieces as they first show; the port imports them directly — a chunk-shape trim, not a DOM one.
const { resource, stateOf, runs, isEmpty, selectable, loading, columns, linkColumn, isCollapsed, groupProps } =
    defineProps<{
        resource: Resource;
        stateOf: RowStateOf;
        runs: Runs;
        isEmpty: boolean;
        selectable: boolean;
        loading: boolean;
        columns: Column[];
        linkColumn: string | undefined;
        isCollapsed: (group: RecordGroup | null) => boolean;
        groupProps: (group: RecordGroup) => GroupProps;
    }>();

const t = useTranslator();
</script>

<template>
    <div v-if="isEmpty && loading" role="status" class="flex flex-col gap-3">
        <span class="sr-only">{{ t('table.loading', { label: resource.pluralModelLabel }) }}</span>
        <Skeleton v-for="index in SKELETON_ROWS" :key="index" class="h-24 rounded-lg motion-reduce:animate-none" />
    </div>
    <div v-else-if="isEmpty" class="rounded-xl border bg-card">
        <slot name="empty" />
    </div>
    <template v-else>
        <SelectCardsPage v-if="selectable" />
        <template v-for="(run, index) in runs" :key="run.group ? groupId(run.group) : `rows-${index}`">
            <!-- The heading of a run's group, as react's DataTableGroupHeading draws it. -->
            <h3
                v-if="run.group"
                data-group-row=""
                class="flex min-h-control items-center rounded-md bg-inset px-3 text-sm"
            >
                <component :is="GroupTitle(groupProps(run.group))" />
            </h3>
            <DataTableCards
                v-if="!isCollapsed(run.group)"
                :label="run.group ? groupProps(run.group).title : (resource.table.heading ?? resource.navigationLabel)"
                :cards="run.rows.map((row) => stateOf(row))"
                :columns="columns"
                :layout="resource.table.columnsLayout"
                :grid="resource.table.contentGrid"
                :link-column="linkColumn"
                :selectable="selectable"
                :loading="loading"
            />
        </template>
    </template>
</template>
