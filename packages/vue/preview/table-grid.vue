<script lang="ts">
import type { Resource, ResourceRecord } from '@halogenhq/core';

type Scene = { resource: Resource; records: ResourceRecord[]; props?: Record<string, unknown> };

// The scenes of the corpus that each carry a table feature, picked from the corpus by name.
const all = import.meta.glob<Scene>('@corpus/previews/tables/*/*.json', { eager: true, import: 'default' });
const names = [
    'text-column/1',
    'column-basics/1',
    'layout/3',
    'grouping/1',
    'grouping/summaries-1',
    'layout/expand',
    'layout/striped',
    'layout/column-borders',
    'layout/record-click-select',
    'empty-state/1',
];
const scenes = names.flatMap((name) => {
    const scene = all[Object.keys(all).find((path) => path.endsWith(`/tables/${name}.json`)) ?? ''];
    return scene ? [{ name, scene }] : [];
});
// The same empty list, narrowed by a search: it offers Reset in place of New.
const empty = scenes.find((list) => list.name === 'empty-state/1');
if (empty)
    scenes.push({
        name: 'empty-state/1 narrowed by a search',
        scene: {
            ...empty.scene,
            records: [],
            props: { ...empty.scene.props, query: { search: 'nothing matches', searchColumns: {}, filters: {} } },
        },
    });
</script>

<script setup lang="ts">
import TableGridList from './table-grid-list.vue';
</script>

<template>
    <div data-halogen-table-grid="" class="flex flex-col gap-6">
        <TableGridList
            v-for="list in scenes"
            :key="list.name"
            :name="list.name"
            :resource="list.scene.resource"
            :records="list.scene.records.slice(0, 6)"
            :props="list.scene.props"
        />
    </div>
</template>
