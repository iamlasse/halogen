<script lang="ts">
import type { Resource, ResourceRecord } from '@halogenhq/core';

type Scene = { resource: Resource; records: ResourceRecord[]; props?: Record<string, unknown> };

// The scenes of the corpus that each carry a table feature, picked from the corpus by name.
const all = import.meta.glob<Scene>('@corpus/previews/tables/*/*.json', { eager: true, import: 'default' });
const names = [
    'text-column/1',
    'grouping/1',
    'layout/3',
    'pagination/1',
    'tabs/1',
    'layout/expand',
    'empty-state/1',
    'filter-basics/1',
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

// A client-side table narrows and sorts the browser's own records: text-column/1's rows, searched to the one whose
// number matches — no visit asked. (A live search's query moves through `showQuery`, which the harness's `before`
// refuses, so the walk holds the initial query's narrowing and sorting; the typing shows on a real panel.)
const base = scenes.find((list) => list.name === 'text-column/1');
if (base) {
    scenes.push({
        name: 'text-column/1 as a client-side table, searched',
        scene: {
            ...base.scene,
            resource: {
                ...base.scene.resource,
                table: { ...base.scene.resource.table, clientSide: true },
            },
            props: {
                ...base.scene.props,
                query: { search: '10263', searchColumns: {}, filters: {} },
            },
        },
    });
    // The same list, translatable: the content locale that its values show, which the session reads them in.
    scenes.push({
        name: 'text-column/1 translatable',
        scene: {
            ...base.scene,
            resource: {
                ...base.scene.resource,
                table: {
                    ...base.scene.resource.table,
                    locales: {
                        available: [
                            { code: 'en', label: 'English' },
                            { code: 'fr', label: 'Français' },
                        ],
                        active: 'en',
                    },
                },
            },
        },
    });
    // The same filters beside their list: the panel draws in place of the popup once the region is wide enough
    // (besideFrom('aboveContent') = '3xl'), and the form applies as it changes.
    const filterable = scenes.find((list) => list.name === 'filter-basics/1');
    if (filterable)
        scenes.push({
            name: 'filter-basics/1 with its filters beside the list',
            scene: {
                ...filterable.scene,
                resource: {
                    ...filterable.scene.resource,
                    table: { ...filterable.scene.resource.table, filtersLayout: 'aboveContent' },
                },
            },
        });
}
</script>

<script setup lang="ts">
import DataTableList from './data-table-list.vue';
</script>

<template>
    <div data-halogen-data-table="" class="flex flex-col gap-6">
        <DataTableList
            v-for="list in scenes"
            :key="list.name"
            :name="list.name"
            :resource="list.scene.resource"
            :records="list.scene.records"
            :props="list.scene.props"
        />
    </div>
</template>
