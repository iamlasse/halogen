<script lang="ts">
import type { Filter, FiltersLayout, FilterValue, Table } from '@halogenhq/core';

// The form of a list's or a dashboard's filters, which the popup, the sidebar's panel and a phone's sheet each hold.
export type FiltersProps = {
    table: Pick<
        Table,
        | 'filters'
        | 'filtersFormColumns'
        | 'filtersFormSchema'
        | 'filtersFormWidth'
        | 'filtersFormMaxHeight'
        | 'deferFilters'
    >;
    layout: FiltersLayout;
    // The `filter[..]` values that the list applied, by filter name.
    values: Record<string, FilterValue>;
    labels: FilterLabels;
    // A relationship filter searches its options under it.
    optionsUrl: string;
};
</script>

<script setup lang="ts">
import {
    changedFilters,
    defersFilters,
    filtersFormParts,
    isBuiltinFilter,
    shownFilters,
    type FilterLabels,
} from '@halogenhq/core/filters';
import { colorClass, sameJson } from '@halogenhq/core';
import { gridColumns } from '@halogenhq/core/grid';
import { computed, ref, watch, type CSSProperties } from 'vue';
import FilterControl from '@/components/filters/filter-control.vue';
import GridLayout from '@/components/fields/grid.vue';
import Button from '@/components/patterns/button.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const props = defineProps<
    FiltersProps & {
        // A change waits for Apply, which then runs one list query for every change. Left out, the form decides by
        // the table's `deferFilters` and the layout.
        deferred?: boolean;
        // The class of the filters' box in a dialog, where it alone scrolls and Apply stays in reach.
        body?: string;
    }
>();

const emit = defineEmits<{
    apply: [values: Record<string, FilterValue>];
    // Closes the popup once the form's changes go out.
    applied: [];
}>();

// How long, in milliseconds, a live list waits for the user to stop writing a rule or a form's field.
const WRITING_DELAY = 500;

// A rule or a form's field is written over many keystrokes, so a live list waits for the writing to stop; the
// rest of the filters apply at once.
const isWritten = (filter: Filter) =>
    isBuiltinFilter(filter) &&
    (filter.component === 'QueryBuilder' || (filter.component === 'QueryFilter' && filter.form !== undefined));

const t = useTranslator();
const draft = ref<Record<string, FilterValue>>({ ...props.values });
const added = ref<string[]>([]);
// What the list filters by, or is about to.
const applied = ref(props.values);
let timer: ReturnType<typeof setTimeout> | undefined;

// The form's drafts follow the values when something other than the form changed them.
watch(
    () => props.values,
    (values) => {
        if (!sameJson(values, applied.value)) draft.value = { ...values };
        applied.value = values;
    },
);

const apply = (next: Record<string, FilterValue>) => {
    clearTimeout(timer);
    if (changedFilters(applied.value, next) === 0) return;
    applied.value = next;
    emit('apply', next);
    emit('applied');
};

const change = (filter: Filter, value: FilterValue | undefined) => {
    const next = { ...draft.value };
    if (value === undefined) delete next[filter.name];
    else next[filter.name] = value;
    draft.value = next;
    // A deferred form waits for its Apply, and nothing applies beneath the user's hand. A live list applies at
    // once, or after a rule or a form's field stops being written.
    if (deferred.value) return;
    clearTimeout(timer);
    if (isWritten(filter)) timer = setTimeout(() => apply(next), WRITING_DELAY);
    else apply(next);
};

const deferred = computed(() => props.deferred ?? defersFilters(props.table, props.layout));
const shown = computed(() => shownFilters(props.table.filters, draft.value, added.value));
const addable = computed(() => props.table.filters.filter((filter) => !shown.value.includes(filter)));
const changes = computed(() => changedFilters(props.values, draft.value));
const maxHeight = computed(() => props.table.filtersFormMaxHeight);
const parts = computed(() => filtersFormParts(shown.value, props.table.filtersFormSchema));
</script>

<template>
    <form novalidate :class="body ? 'contents' : 'flex flex-col gap-3'" @submit.prevent="apply(draft)">
        <div
            :class="cn('flex flex-col gap-4', body ?? (maxHeight && '-m-1 overflow-y-auto p-1'))"
            :style="maxHeight ? ({ maxHeight: `${maxHeight}px` } as CSSProperties) : undefined"
        >
            <template v-for="(part, index) in parts" :key="index">
                <section v-if="part.part !== null && part.part.kind === 'section'" class="flex flex-col gap-2">
                    <span class="text-sm font-medium">{{ part.part.heading }}</span>
                    <p v-if="part.part.description" class="text-sm text-muted-foreground">
                        {{ part.part.description }}
                    </p>
                    <!-- shortcut: a schema's collapsible section draws open until Collapsible joins this form's
                    slice; none of the walked resources names one. -->
                    <GridLayout :columns="gridColumns(part.part.columns ?? table.filtersFormColumns)">
                        <FilterControl
                            v-for="filter in part.filters"
                            :key="filter.name"
                            :filter="filter"
                            :value="draft[filter.name]"
                            :labels="labels[filter.name] ?? {}"
                            @change="(value) => change(filter, value)"
                        />
                    </GridLayout>
                </section>
                <div v-else>
                    <GridLayout
                        :columns="
                            gridColumns(
                                part.part !== null && part.part.kind === 'grid'
                                    ? part.part.columns
                                    : table.filtersFormColumns,
                            )
                        "
                    >
                        <FilterControl
                            v-for="filter in part.filters"
                            :key="filter.name"
                            :filter="filter"
                            :value="draft[filter.name]"
                            :labels="labels[filter.name] ?? {}"
                            @change="(value) => change(filter, value)"
                        />
                    </GridLayout>
                </div>
            </template>
        </div>
        <div v-if="addable.length > 0 || deferred" class="flex flex-wrap items-center gap-2">
            <!-- shortcut: the "Add filter" menu lands with its slice; until then a hidden filter joins only through
            its own control, which the walked resources never need. -->
            <Skeleton v-if="addable.length > 0" aria-hidden="true" class="h-control-sm w-28" />
            <Button v-if="deferred" type="submit" size="sm" class="ms-auto">
                {{ t('table.filters.apply') }}
                <span v-if="changes > 0" :class="cn('status-badge', colorClass('gray', 'subtle'))">
                    <span aria-hidden="true">{{ changes }}</span>
                    <span class="sr-only">{{ t('table.filters.changes', { count: changes }) }}</span>
                </span>
            </Button>
        </div>
    </form>
</template>
