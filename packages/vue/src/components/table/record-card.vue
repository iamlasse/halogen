<script setup lang="ts">
import type { Column, ColumnLayout, ResourceRecord } from '@halogenhq/core';
import { computed, provide } from 'vue';
import CardImage from '@/components/table/card-image.vue';
import CardPlaced from '@/components/table/card-placed.vue';
import CardPart from '@/components/table/card-part.vue';
import SelectRowCheckbox from '@/components/table/select-row-checkbox.vue';
import { ROW, useRows } from '@/components/table/data-table-cells';
import { type RowState } from '@/components/table/data-table-cells';
import { cn } from '@/lib/cn';
import { followed } from '@/lib/followed';
import { useSnapshot } from '@/lib/use-snapshot';

// A record's card, in a narrow list's place of its row, or on a columns layout at every width. As a table's row
// does, the card provides its state to the cells it holds, and only what shows the selection follows it.
const {
    state: shown,
    columns,
    layout,
    linkColumn,
    selectable,
} = defineProps<{
    state: RowState;
    columns: Column[];
    // Without one, the columns take their places on the card.
    layout: ColumnLayout[] | undefined;
    // Titles a card whose columns name no title.
    linkColumn: string | undefined;
    // Whether the cards take checkboxes, whose room a card that can't be selected keeps.
    selectable: boolean;
}>();

const rows = useRows();
provide(ROW, followed(computed(() => shown)));

const record = computed(() => shown.record);
const tint = computed(() => rows.tint(shown.record, 0));
const selected = useSnapshot(rows.selection, ({ keys }) => keys.has(shown.key));
const click = (event: MouseEvent) => rows.click(event, shown);
const image = computed(() =>
    layout?.length
        ? undefined
        : columns.find(
              (column): column is Extract<Column, { component: 'ImageColumn' }> =>
                  column.card === 'image' && column.component === 'ImageColumn',
          ),
);
const byName = computed(() => new Map(columns.map((column) => [column.name, column])));
</script>

<template>
    <!-- The click only widens the target of the card's own link and checkbox, which take the keys. -->
    <li
        :data-record-row="shown.key"
        :data-state="selected ? 'selected' : undefined"
        :class="
            cn(
                '@container flex min-w-0 flex-col gap-2 rounded-lg border bg-card px-3 py-2.5 text-sm transition-colors duration-(--duration-fast) has-[[data-row-link]]:cursor-pointer has-[[data-loading]]:bg-inset data-[state=selected]:border-primary',
                tint,
                shown.clicks && 'cursor-pointer',
            )
        "
        @mousedown="click"
        @mouseup="click"
        @click="click"
    >
        <div class="flex min-w-0 items-start gap-2">
            <!-- As a row keeps its checkbox's cell, so that the card's image and lines start where the others' do. -->
            <SelectRowCheckbox v-if="shown.canSelect" />
            <span v-else-if="selectable" aria-hidden="true" class="size-4 shrink-0" />
            <CardImage v-if="image" :column="image" :value="record[image.name]" />
            <div class="min-w-0 flex-1 flow-root">
                <!-- The actions float at the end of the first line, a line high and centred on it, so the lines below
                     take the card's width. -->
                <div class="float-end -my-0.5 ms-2 flex items-center gap-1 empty:hidden pointer-coarse:gap-2.5">
                    <template v-if="rows.expands"><component :is="rows.expandToggle(shown, true)" /></template>
                    <component :is="rows.actions(shown, true)" />
                </div>
                <!-- Blocks rather than a flex column, which would keep beside the actions all the way down. -->
                <div class="space-y-1">
                    <template v-if="layout?.length">
                        <CardPart
                            v-for="(part, index) in layout"
                            :key="index"
                            :part="part"
                            :columns="byName"
                            :record="record"
                        />
                    </template>
                    <CardPlaced v-else :columns="columns" :link-column="linkColumn" :record="record" />
                </div>
            </div>
        </div>
        <template v-if="shown.expanded"><component :is="rows.expansion(shown)" /></template>
    </li>
</template>
