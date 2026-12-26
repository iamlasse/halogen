<script lang="ts">
import type { Column, Resource, ResourceRecord } from '@halogenhq/core';

type TextScene = { resource: Resource; records: ResourceRecord[]; props?: Record<string, unknown> };

// Every text-column scene of the corpus the server holds, drawn cell by cell as the table will draw them: bare, as the
// list's title shows it (cut to a line), and inside a link.
const scenes = import.meta.glob<TextScene>('@corpus/previews/tables/text-column/*.json', {
    eager: true,
    import: 'default',
});
</script>

<script setup lang="ts">
import { computed, h, type VNode } from 'vue';
import type { RowLinkWrapper } from '@/components/columns/column-cell';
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

// The wire's text column, by the component that draws it.
type Cells = { name: string; records: ResourceRecord[]; columns: Extract<Column, { component: 'TextColumn' }>[] };

const cells = computed<Cells[]>(() =>
    Object.entries(scenes)
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
        .map(([path, scene]) => ({
            name: path.slice(path.lastIndexOf('/') + 1).replace('.json', ''),
            records: scene.records,
            columns: scene.resource.table.columns.filter(
                (column): column is Cells['columns'][number] => column.component === 'TextColumn',
            ),
        })),
);

// Stands where the table's row link goes, around a cell's value.
const link: RowLinkWrapper = (content: VNode) => h('a', { href: '#', 'data-row-link': '' }, [content]);
</script>

<template>
    <div data-halogen-table-cells="" style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start">
        <section v-for="cell in cells" :key="cell.name" :style="CARD">
            <p :style="NAME">{{ cell.name }}</p>
            <!-- A phone's window is narrower than a table's columns: the table scrolls inside its card. -->
            <div style="overflow-x: auto">
                <table style="border-collapse: collapse; width: 100%">
                    <thead>
                        <tr>
                            <th v-for="column in cell.columns" :key="column.name" :style="CELL" class="text-start">
                                {{ column.label }}
                            </th>
                            <th :style="CELL" class="text-start">title, cut narrow</th>
                            <th :style="CELL" class="text-start">title, in a link</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="record in cell.records" :key="String(record[cell.columns[0]?.name ?? 'id'])">
                            <td v-for="column in cell.columns" :key="column.name" :style="CELL">
                                <TextColumnCell :column :value="record[column.name]" :record />
                            </td>
                            <!-- Narrow enough that a title is cut, and shows what it cut. A table's cell takes no max-width, so the box inside
                        it holds the measure. -->
                            <td v-if="cell.columns[0]" :style="CELL">
                                <div :style="{ width: '2rem' }">
                                    <TextColumnCell
                                        :column="cell.columns[0]"
                                        :value="record[cell.columns[0].name]"
                                        :record
                                        truncate
                                    />
                                </div>
                            </td>
                            <td v-if="cell.columns[0]" :style="CELL">
                                <TextColumnCell
                                    :column="cell.columns[0]"
                                    :value="record[cell.columns[0].name]"
                                    :record
                                    :link="link"
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
