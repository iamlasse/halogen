<script lang="ts">
import type { Column, Resource, ResourceRecord } from '@halogenhq/core';

type Scene = { resource: Resource; records: ResourceRecord[]; props?: Record<string, unknown> };

// The corpus's scenes of the columns that have a cell of their own, drawn column by column as the table's rows draw
// them. A glob takes its pattern and its options written out, each time.
const scenes: Record<string, Scene> = {
    ...import.meta.glob<Scene>('@corpus/previews/tables/text-column/*.json', { eager: true, import: 'default' }),
    ...import.meta.glob<Scene>('@corpus/previews/tables/icon-column/*.json', { eager: true, import: 'default' }),
    ...import.meta.glob<Scene>('@corpus/previews/tables/image-column/*.json', { eager: true, import: 'default' }),
    ...import.meta.glob<Scene>('@corpus/previews/tables/color-column/*.json', { eager: true, import: 'default' }),
};
</script>

<script setup lang="ts">
import { computed, h, type Component, type VNode } from 'vue';
import type { RowLinkWrapper } from '@/components/columns/column-cell';
import ColorColumnCell from '@/components/columns/color-column.vue';
import IconColumnCell from '@/components/columns/icon-column.vue';
import ImageColumnCell from '@/components/columns/image-column.vue';
import TextColumnCell from '@/components/columns/text-column.vue';

// The harness's stylesheet holds only the classes the package's sources name, so the fixture's own layout rides in
// inline styles, as the other fixtures' do.
const CARD = {
    border: '1px solid var(--border)',
    borderRadius: '0.75rem',
    padding: '1rem',
    minWidth: '0',
    flex: '1 1 46rem',
} as const;
const CELL = { border: '1px solid var(--border)', padding: '0.25rem 0.5rem', verticalAlign: 'top' } as const;
const NAME = { fontSize: '0.75rem', color: 'var(--muted-foreground)', marginBottom: '0.5rem' } as const;

// The cell that draws a column, by the component that names it. A column without one here draws with the cells'
// dispatcher, which lands with it. Cast, not inferred: a union of four components' types is too large to represent.
const CELLS = {
    TextColumn: TextColumnCell,
    IconColumn: IconColumnCell,
    ImageColumn: ImageColumnCell,
    ColorColumn: ColorColumnCell,
} as Record<string, Component>;

const cells = computed(() =>
    Object.entries(scenes)
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
        .map(([path, scene]) => ({
            name: path.slice(path.indexOf('/tables/') + '/tables/'.length).replace('.json', ''),
            records: scene.records,
            columns: scene.resource.table.columns.filter((column: Column) => column.component in CELLS),
        })),
);

// What no scene of this corpus holds: an image column by each of its options (upstream's three scenes, drawn out),
// and a cell that carries a state of its own, which the server gives a row (`$cells`) and no frozen scene has.
const IMAGES = [
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='64'><rect width='84' height='64' fill='lavender'/><circle cx='42' cy='32' r='18' fill='midnightblue'/></svg>",
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='64'><rect width='84' height='64' fill='peachpuff'/><path d='M20 48 42 16l22 32z' fill='sienna'/></svg>",
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='64'><rect width='84' height='64' fill='honeydew'/><rect x='24' y='16' width='36' height='32' fill='seagreen'/></svg>",
];
// Each on the wire's own shape, as a scene would carry it.
const imageColumns: Extract<Column, { component: 'ImageColumn' }>[] = [
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Images',
        searchable: false,
        sortable: false,
        toggleable: false,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'By its size',
        searchable: false,
        sortable: false,
        toggleable: false,
        size: 48,
        imageWidth: 72,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Circular',
        searchable: false,
        sortable: false,
        toggleable: false,
        circular: true,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Square',
        searchable: false,
        sortable: false,
        toggleable: false,
        square: true,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Stacked',
        searchable: false,
        sortable: false,
        toggleable: false,
        stacked: true,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Cut to two',
        searchable: false,
        sortable: false,
        toggleable: false,
        limit: 2,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Wrapped',
        searchable: false,
        sortable: false,
        toggleable: false,
        wrap: true,
        size: 32,
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'A default',
        searchable: false,
        sortable: false,
        toggleable: false,
        defaultUrl: IMAGES[1],
    },
    {
        component: 'ImageColumn',
        name: 'images',
        label: 'Decorative',
        searchable: false,
        sortable: false,
        toggleable: false,
        decorative: true,
    },
];
const stateColumn: Extract<Column, { component: 'IconColumn' }> = {
    component: 'IconColumn',
    name: 'state',
    label: 'State',
    searchable: false,
    sortable: false,
    toggleable: false,
    icons: [{ value: 'ok', icon: 'circle-check' }],
};
const stateRecords: ResourceRecord[] = [
    {
        id: 1,
        state: 'ok',
        $cells: { state: { icon: 'triangle-exclamation-point', color: 'danger', tooltip: 'Needs a look' } },
    },
    { id: 2, state: 'ok' },
];

// Stands where the table's row link goes, around a cell's value.
const link: RowLinkWrapper = (content: VNode) => h('a', { href: '#', 'data-row-link': '' }, [content]);
</script>

<template>
    <div data-halogen-table-cells="" style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start">
        <section v-for="cell in cells" :key="cell.name" :style="CARD" :data-scene="cell.name">
            <p :style="NAME">{{ cell.name }}</p>
            <!-- A phone's window is narrower than a table's columns: the table scrolls inside its card. -->
            <div style="overflow-x: auto">
                <table style="border-collapse: collapse; width: 100%">
                    <thead>
                        <tr>
                            <th v-for="column in cell.columns" :key="column.name" :style="CELL" class="text-start">
                                {{ column.label }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(record, index) in cell.records" :key="String(record.id ?? index)">
                            <td v-for="column in cell.columns" :key="column.name" :style="CELL">
                                <component :is="CELLS[column.component]" :column :value="record[column.name]" :record />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <!-- The first column three ways: bare, as the list's title cuts it to a line (a text column), and inside a
                 link. -->
            <template v-if="cell.columns[0]">
                <p :style="{ ...NAME, marginTop: '0.75rem' }">
                    first column: bare{{ cell.columns[0].component === 'TextColumn' ? ' · cut narrow' : '' }} · in a
                    link
                </p>
                <div style="overflow-x: auto">
                    <table style="border-collapse: collapse">
                        <tbody>
                            <tr v-for="(record, index) in cell.records.slice(0, 2)" :key="'variants' + index">
                                <td :style="CELL">
                                    <component
                                        :is="CELLS[cell.columns[0].component]"
                                        :column="cell.columns[0]"
                                        :value="record[cell.columns[0].name]"
                                        :record
                                    />
                                </td>
                                <!-- A table's cell takes no max-width, so the box inside it holds the measure. -->
                                <td v-if="cell.columns[0].component === 'TextColumn'" :style="CELL">
                                    <div style="width: 2rem">
                                        <TextColumnCell
                                            :column="cell.columns[0]"
                                            :value="record[cell.columns[0].name]"
                                            :record
                                            truncate
                                        />
                                    </div>
                                </td>
                                <td :style="CELL">
                                    <TextColumnCell
                                        v-if="cell.columns[0].component === 'TextColumn'"
                                        :column="cell.columns[0]"
                                        :value="record[cell.columns[0].name]"
                                        :record
                                        :link="link"
                                    />
                                    <!-- Inside a link the icon itself shows the cell's tooltip. -->
                                    <IconColumnCell
                                        v-else-if="cell.columns[0].component === 'IconColumn'"
                                        :column="cell.columns[0]"
                                        :value="record[cell.columns[0].name]"
                                        :record
                                        linked
                                    />
                                    <component
                                        :is="CELLS[cell.columns[0].component]"
                                        v-else
                                        :column="cell.columns[0]"
                                        :value="record[cell.columns[0].name]"
                                        :record
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
        </section>
        <section :style="CARD" data-scene="fixture/image-column">
            <p :style="NAME">image column by its options — no scene of this corpus; upstream holds three</p>
            <div style="overflow-x: auto">
                <table style="border-collapse: collapse">
                    <tbody>
                        <tr v-for="(column, index) in imageColumns" :key="index">
                            <td :style="CELL" class="text-muted-foreground">{{ column.label }}</td>
                            <td :style="CELL">
                                <ImageColumnCell :column :value="index === 7 ? [] : IMAGES" :record="{}" />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
        <section :style="CARD" data-scene="fixture/own-state">
            <p :style="NAME">a cell that carries a state of its own — bare, and inside the row's link</p>
            <div style="overflow-x: auto">
                <table style="border-collapse: collapse">
                    <tbody>
                        <tr v-for="record in stateRecords" :key="String(record.id)">
                            <td :style="CELL">
                                <IconColumnCell :column="stateColumn" :value="record.state" :record />
                            </td>
                            <td :style="CELL">
                                <IconColumnCell :column="stateColumn" :value="record.state" :record linked />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
