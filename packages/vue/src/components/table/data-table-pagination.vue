<script setup lang="ts">
import type { Paginator, Records, Table } from '@halogenhq/core';
import {
    cappedTotal,
    extremePages,
    isCursorPaginator,
    leavesPagesOut,
    pageTurn,
    paginationSummary,
    typedPage,
    type PageChange as PaginationChanges,
} from '@halogenhq/core/table';
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import { controlSurface, fieldSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import Input from '@/components/ui/input.vue';
import Select from '@/components/ui/select/select.vue';
import SelectContent from '@/components/ui/select/select-content.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import SelectValue from '@/components/ui/select/select-value.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// The pager is a band of its own at the density's small control height. Its buttons keep its muted text, as its page
// links do, so that the current page alone reads in the foreground. A page turned brings the table's top into view and
// the focus to its caption, so that a long page doesn't open at its bottom.
const {
    records,
    table,
    searchCapped = false,
    label,
} = defineProps<{
    records: Records;
    table: Pick<
        Table,
        | 'paginationPageOptions'
        | 'allPaginationPageOption'
        | 'maxSelectableRecords'
        | 'withoutPagination'
        | 'extremePaginationLinks'
        | 'countLimit'
    >;
    // The search engine found more records than the list reads, so its total is approximate.
    searchCapped?: boolean;
    // The landmark's name, unique on the page, as a table that another page embeds needs.
    label: string;
}>();

const emit = defineEmits<{ change: [changes: PaginationChanges] }>();

const t = useTranslator();
const items = computed(() =>
    table.paginationPageOptions.map((size) => ({
        value: String(size),
        label:
            table.allPaginationPageOption && size === table.maxSelectableRecords
                ? t('table.pagination.all')
                : String(size),
    })),
);
const root = ref<HTMLElement | null>(null);
const turning = ref(false);
const turn = (changes: PaginationChanges) => {
    turning.value = true;
    emit('change', changes);
};
watch(
    () => records,
    () => {
        if (!turning.value) return;
        turning.value = false;
        const list = root.value?.closest<HTMLElement>('[data-halogen-table]');
        list?.scrollIntoView({ block: 'start' });
        list?.querySelector<HTMLElement>('caption')?.focus({ preventScroll: true });
    },
);

const pages = computed(() => {
    let previous: PaginationChanges | null;
    let next: PaginationChanges | null;
    let numbered: Paginator | null = null;
    if (isCursorPaginator(records)) {
        previous = records.prev_cursor ? { cursor: records.prev_cursor } : null;
        next = records.next_cursor ? { cursor: records.next_cursor } : null;
    } else if ('total' in records) {
        numbered = records;
        previous = records.current_page > 1 ? pageTurn(records, records.current_page - 1) : null;
        next = records.current_page < records.last_page ? pageTurn(records, records.current_page + 1) : null;
    } else {
        previous = records.current_page > 1 ? { page: records.current_page - 1 } : null;
        next = records.next_page_url ? { page: records.current_page + 1 } : null;
    }
    const capped = cappedTotal(records, table.countLimit, searchCapped);
    const extremes = table.extremePaginationLinks
        ? extremePages(records, capped !== null)
        : { first: null, last: null };
    return {
        previous,
        next,
        // One page has nowhere to turn.
        pager: previous || next,
        // A capped total knows no last page, whose number the links and the field would guess.
        shown: capped === null ? numbered : null,
        numbered,
        capped,
        extremes,
        hasLast: table.extremePaginationLinks && 'last_page' in records && capped === null,
        // The first and last links are the previous and next pages, which have their own buttons.
        links: numbered ? numbered.links.slice(1, -1) : [],
    };
});

const perPage = (value: string | null) => {
    if (value) turn({ per_page: Number(value), page: undefined, cursor: undefined });
};

// Where the viewer jumps by typing a page, since the links leave some out.
const jump = ref('');
const jumpTo = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    const page = typedPage(jump.value, pages.value.numbered!.last_page);
    if (page === null) return;
    jump.value = '';
    turn(pageTurn(pages.value.numbered!, page));
};
</script>

<template>
    <div v-if="records.data.length > 0 || pages.previous" ref="root" class="@container">
        <div class="flex min-w-0 items-center gap-2 text-sm whitespace-nowrap text-muted-foreground">
            <span class="hidden min-w-0 truncate @xl:block">{{ paginationSummary(records, t, pages.capped) }}</span>
            <div class="ms-auto flex items-center gap-2">
                <div v-if="!table.withoutPagination && items.length > 1" class="hidden items-center gap-2 @lg:flex">
                    <span class="hidden @3xl:inline">{{ t('table.pagination.per_page') }}</span>
                    <Select :items="items" :value="String(records.per_page)" @update:value="perPage">
                        <SelectTrigger
                            :aria-label="t('table.pagination.per_page')"
                            size="sm"
                            :class="cn('w-18 data-[size=sm]:h-control-sm', fieldSurface)"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem v-for="item in items" :key="item.value" :value="item.value">
                                {{ item.label }}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <nav v-if="pages.pager" :aria-label="label" class="flex items-center gap-1">
                    <Button
                        v-if="table.extremePaginationLinks"
                        variant="outline"
                        icon-only
                        size="sm"
                        :class="cn('size-control-sm', controlSurface, 'text-muted-foreground')"
                        :aria-label="t('table.pagination.first')"
                        :disabled="!pages.extremes.first"
                        @click="pages.extremes.first && turn(pages.extremes.first)"
                    >
                        <ChevronsLeftIcon class="rtl:rotate-180" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        :class="cn('h-control-sm', controlSurface, 'text-muted-foreground')"
                        :disabled="!pages.previous"
                        @click="pages.previous && turn(pages.previous)"
                    >
                        <ChevronLeftIcon class="rtl:rotate-180" />
                        {{ t('table.pagination.previous') }}
                    </Button>
                    <template v-if="pages.shown">
                        <span class="px-1 @5xl:hidden">
                            {{
                                t('table.pagination.page', {
                                    page: pages.shown.current_page,
                                    pages: Math.max(pages.shown.last_page, 1),
                                })
                            }}
                        </span>
                        <!-- The current page is marked by a muted fill, weight and text colour together, never by a fill
                             alone. The fill is the table's hover step, since the accent barely shows on the page's
                             background. -->
                        <ul class="hidden items-center gap-1 @5xl:flex">
                            <li v-for="(link, index) in pages.links" :key="link.page ?? `gap-${index}`">
                                <Button
                                    v-if="link.page"
                                    variant="ghost"
                                    size="sm"
                                    :class="
                                        cn(
                                            'h-control-sm min-w-control-sm',
                                            link.active &&
                                                'bg-(--row-hover) font-semibold text-foreground hover:bg-(--row-hover) dark:hover:bg-(--row-hover)',
                                        )
                                    "
                                    :aria-label="t('table.pagination.go_to_page', { page: link.page })"
                                    :aria-current="link.active ? 'page' : undefined"
                                    @click="!link.active && turn(pageTurn(pages.shown!, link.page!))"
                                >
                                    {{ link.page }}
                                </Button>
                                <span v-else aria-hidden="true" class="px-1">…</span>
                            </li>
                        </ul>
                    </template>
                    <span v-else-if="pages.numbered" class="px-1">
                        {{ t('table.pagination.current_page', { page: pages.numbered.current_page }) }}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        :class="cn('h-control-sm', controlSurface, 'text-muted-foreground')"
                        :disabled="!pages.next"
                        @click="pages.next && turn(pages.next)"
                    >
                        {{ t('table.pagination.next') }}
                        <ChevronRightIcon class="rtl:rotate-180" />
                    </Button>
                    <Button
                        v-if="pages.hasLast"
                        variant="outline"
                        icon-only
                        size="sm"
                        :class="cn('size-control-sm', controlSurface, 'text-muted-foreground')"
                        :aria-label="t('table.pagination.last')"
                        :disabled="!pages.extremes.last"
                        @click="pages.extremes.last && turn(pages.extremes.last)"
                    >
                        <ChevronsRightIcon class="rtl:rotate-180" />
                    </Button>
                    <Input
                        v-if="pages.shown && leavesPagesOut(pages.shown.links)"
                        v-model="jump"
                        type="number"
                        inputmode="numeric"
                        :min="1"
                        :max="pages.shown.last_page"
                        :placeholder="t('table.pagination.jump')"
                        :aria-label="t('table.pagination.jump')"
                        :class="cn('hidden h-control-sm w-28 @6xl:block', fieldSurface)"
                        @keydown="jumpTo"
                    />
                </nav>
            </div>
        </div>
    </div>
</template>
