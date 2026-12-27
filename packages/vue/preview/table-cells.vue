<script lang="ts">
import type { Column, Resource, ResourceRecord } from '@halogenhq/core';

type Scene = { resource: Resource; records: ResourceRecord[]; props?: Record<string, unknown> };

// Every table scene of the corpus the server holds, drawn column by column through the cells' own dispatcher, as the
// table's rows will draw them. A glob takes its pattern and its options written out.
const scenes = import.meta.glob<Scene>('@corpus/previews/tables/*/*.json', { eager: true, import: 'default' });
</script>

<script setup lang="ts">
import { isEditableColumn } from '@halogenhq/core/table';
import { h, type VNode } from 'vue';
import type { CellEdit } from '@/components/columns/cell-write';
import type { RowLinkWrapper } from '@/components/columns/column-cell';
import ColumnCell from '@/components/columns/column-cell.vue';
import IconColumnCell from '@/components/columns/icon-column.vue';
import ImageColumnCell from '@/components/columns/image-column.vue';
import TextColumnCell from '@/components/columns/text-column.vue';
import { expectWrite, followCellWrites, writtenAt } from './cell-writes';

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
const ROWS = 4;

followCellWrites();

// A row as the fixture draws it: the record, and for each column the user may change, what its cell writes through.
type Row = { record: ResourceRecord; edits: Record<string, CellEdit> };

// What a cell that the user may change writes through: where a list's would, under the scene's own records (rows of
// different scenes share their keys).
const editOf = (scene: string, name: string, keyName: string, record: ResourceRecord): CellEdit => {
    const base = `/admin/scenes/${encodeURIComponent(scene)}`;
    const edit: CellEdit = {
        url: `${base}/${encodeURIComponent(String(record[keyName]))}/columns/${encodeURIComponent(name)}`,
        optionsUrl: `${base}/columns/${encodeURIComponent(name)}/options`,
        slug: 'posts',
        keyName,
        key: String(record[keyName]),
        version: () => 1,
    };
    expectWrite(edit.url, record);
    return edit;
};

const rowsOf = (scene: string, columns: Column[], keyName: string, records: ResourceRecord[]): Row[] =>
    records.map((record) => ({
        record,
        edits: Object.fromEntries(
            columns
                .filter(isEditableColumn)
                .map((column) => [column.name, editOf(scene, column.name, keyName, record)]),
        ),
    }));

// What a cell shows: the record's value, or what the cell last wrote (see cell-writes.ts).
const valueIn = (row: Row, column: Column): unknown =>
    (row.edits[column.name] ? (writtenAt(row.edits[column.name].url) ?? row.record) : row.record)[column.name];

// The scenes never change under the fixture, so this is read once.
const cells = Object.entries(scenes)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    // Another corpus files a widget's scene under the tables too, which has no list to draw cells for.
    .filter(([, scene]) => scene?.resource?.table)
    .map(([path, scene]) => {
        const name = path.slice(path.indexOf('/tables/') + '/tables/'.length).replace('.json', '');
        const columns = scene.resource.table.columns as Column[];
        return {
            name,
            columns,
            keyName: scene.resource.recordRouteKeyName,
            rows: rowsOf(name, columns, scene.resource.recordRouteKeyName, scene.records.slice(0, ROWS)),
        };
    });

// Each on the wire's own shape, as a scene would carry it.
const base = { searchable: false, sortable: false, toggleable: false };

// Upstream's two select columns that open a search, which this corpus holds no scene of: one over its own options,
// and one over a relationship's records, which it searches on the server as it opens.
const searchColumns: Extract<Column, { component: 'SelectColumn' }>[] = [
    {
        component: 'SelectColumn',
        name: 'region',
        label: 'Region',
        ...base,
        card: 'meta',
        nullable: true,
        options: [
            { value: 'California', label: 'California' },
            { value: 'New York', label: 'New York' },
            { value: 'Texas', label: 'Texas' },
        ],
        searchableOptions: true,
    },
    {
        component: 'SelectColumn',
        name: 'category_id',
        label: 'Category',
        ...base,
        card: 'meta',
        relationship: { titleAttribute: 'name' },
        searchableOptions: true,
    },
];
const searchRecords: ResourceRecord[] = [
    { id: 2, region: 'California' },
    { id: 1, slug: 'aria-wireless-headphones', category_id: 5, $cells: { category_id: { label: 'Headphones' } } },
];

// The search columns, each with the one row that shows it: bare, and inside the row's link.
const searchRows = searchColumns.map((column, index) => ({
    column,
    row: rowsOf('fixture/select-search', [column], 'id', [searchRecords[index]])[0],
}));

// Stands where the table's row link goes, around a cell's value.
const link: RowLinkWrapper = (content: VNode) => h('a', { href: '#', 'data-row-link': '' }, [content]);

// What no scene of this corpus holds: an image column by each of its options (upstream's three scenes, drawn out),
// and a cell that carries a state of its own, which the server gives a row (`$cells`) and no frozen scene has.
const IMAGES = [
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='64'><rect width='84' height='64' fill='lavender'/><circle cx='42' cy='32' r='18' fill='midnightblue'/></svg>",
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='64'><rect width='84' height='64' fill='peachpuff'/><path d='M20 48 42 16l22 32z' fill='sienna'/></svg>",
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='64'><rect width='84' height='64' fill='honeydew'/><rect x='24' y='16' width='36' height='32' fill='seagreen'/></svg>",
];
const imageColumns: Extract<Column, { component: 'ImageColumn' }>[] = [
    { component: 'ImageColumn', name: 'images', label: 'Images', ...base },
    { component: 'ImageColumn', name: 'images', label: 'By its size', ...base, size: 48, imageWidth: 72 },
    { component: 'ImageColumn', name: 'images', label: 'Circular', ...base, circular: true },
    { component: 'ImageColumn', name: 'images', label: 'Square', ...base, square: true },
    { component: 'ImageColumn', name: 'images', label: 'Stacked', ...base, stacked: true },
    { component: 'ImageColumn', name: 'images', label: 'Cut to two', ...base, limit: 2 },
    { component: 'ImageColumn', name: 'images', label: 'Wrapped', ...base, wrap: true, size: 32 },
    { component: 'ImageColumn', name: 'images', label: 'A default', ...base, defaultUrl: IMAGES[1] },
    { component: 'ImageColumn', name: 'images', label: 'Decorative', ...base, decorative: true },
];
const stateColumn: Extract<Column, { component: 'IconColumn' }> = {
    component: 'IconColumn',
    name: 'state',
    label: 'State',
    ...base,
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
                            <th
                                v-for="column in cell.columns"
                                :key="column.name"
                                :style="CELL"
                                class="text-start"
                                :data-column="column.component"
                            >
                                {{ column.label }}
                                <span class="text-xs text-muted-foreground">{{ column.component }}</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(row, index) in cell.rows" :key="String(row.record[cell.keyName] ?? index)">
                            <td v-for="column in cell.columns" :key="column.name" :style="CELL">
                                <ColumnCell
                                    :column
                                    :value="valueIn(row, column)"
                                    :record="row.record"
                                    :edit="row.edits[column.name] ?? null"
                                />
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
                            <tr v-for="(row, index) in cell.rows.slice(0, 2)" :key="'variants' + index">
                                <td :style="CELL">
                                    <ColumnCell
                                        :column="cell.columns[0]"
                                        :value="valueIn(row, cell.columns[0])"
                                        :record="row.record"
                                        :edit="row.edits[cell.columns[0].name] ?? null"
                                    />
                                </td>
                                <!-- A table's cell takes no max-width, so the box inside it holds the measure. -->
                                <td v-if="cell.columns[0].component === 'TextColumn'" :style="CELL">
                                    <div style="width: 2rem">
                                        <TextColumnCell
                                            :column="cell.columns[0]"
                                            :value="valueIn(row, cell.columns[0])"
                                            :record="row.record"
                                            truncate
                                        />
                                    </div>
                                </td>
                                <td :style="CELL">
                                    <!-- Inside a link the icon itself shows the cell's tooltip. -->
                                    <IconColumnCell
                                        v-if="cell.columns[0].component === 'IconColumn'"
                                        :column="cell.columns[0]"
                                        :value="valueIn(row, cell.columns[0])"
                                        :record="row.record"
                                        linked
                                    />
                                    <ColumnCell
                                        v-else
                                        :column="cell.columns[0]"
                                        :value="valueIn(row, cell.columns[0])"
                                        :record="row.record"
                                        :link="link"
                                        :edit="row.edits[cell.columns[0].name] ?? null"
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
        </section>
        <section :style="CARD" data-scene="fixture/select-search">
            <p :style="NAME">select columns that open a search — no scene of this corpus; upstream holds two</p>
            <div style="overflow-x: auto">
                <table style="border-collapse: collapse">
                    <tbody>
                        <tr v-for="({ column, row }, index) in searchRows" :key="index">
                            <td :style="CELL" class="text-muted-foreground">{{ column.label }}</td>
                            <td :style="CELL">
                                <ColumnCell
                                    :column
                                    :value="valueIn(row, column)"
                                    :record="row.record"
                                    :edit="row.edits[column.name]"
                                />
                            </td>
                            <td :style="CELL">
                                <ColumnCell
                                    :column
                                    :value="valueIn(row, column)"
                                    :record="row.record"
                                    :link="link"
                                    :edit="row.edits[column.name]"
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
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
