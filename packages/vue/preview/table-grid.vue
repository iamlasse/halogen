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
    'pagination/1',
    'pagination/6',
    'tabs/1',
    'empty-state/1',
];
const scenes = names.flatMap((name) => {
    const scene = all[Object.keys(all).find((path) => path.endsWith(`/tables/${name}.json`)) ?? ''];
    return scene ? [{ name, scene }] : [];
});
// The pager's first scene over two pages, as upstream's own render of a list shows it: page 1 of 2.
const paged = scenes.find((list) => list.name === 'pagination/1');
if (paged)
    scenes.push({
        name: 'pagination/1 over two pages',
        scene: {
            ...paged.scene,
            props: {
                ...paged.scene.props,
                paginator: {
                    current_page: 1,
                    last_page: 2,
                    per_page: 2,
                    total: 3,
                    from: 1,
                    to: 2,
                    links: [
                        { url: '/admin/orders?page=1', label: '&laquo; Previous', page: null, active: false },
                        { url: '/admin/orders?page=1', label: '1', page: 1, active: true },
                        { url: '/admin/orders?page=2', label: '2', page: 2, active: false },
                        { url: '/admin/orders?page=2', label: 'Next &raquo;', page: null, active: false },
                    ],
                    path: '/admin/orders',
                    first_page_url: '/admin/orders?page=1',
                    last_page_url: '/admin/orders?page=2',
                    next_page_url: '/admin/orders?page=2',
                    prev_page_url: null,
                },
            },
        },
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
