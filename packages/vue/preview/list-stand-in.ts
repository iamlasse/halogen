import type { FilterValue, Resource, ResourceRecord, SortLevel, TableQuery } from '@halogenhq/core';
import { LIST_SEARCH, type ListParams } from '@halogenhq/core/table';
import { computed, ref } from 'vue';
import { listProps } from './frame-scene';

// What a list's framed scene needs beside its props: the page's query and the records of the page it asks for.
type StandIn = {
    resource: Resource;
    records: ResourceRecord[];
    props?: Record<string, unknown>;
};

// A stand-in for the server a framed list reports to. The harness has no server, so it refuses every visit; a list's
// session would then change nothing. The table gives a table on no page a seam — its session hands over what the user
// changed, in place of a visit — and this answers at it with the page that matches: the records of that page, in that
// order, under that tab. It holds the scene's records alone, so a sort or a filter changes what is asked, not what
// the records are.
export function useListStandIn({ resource, records: given, props: scene }: StandIn) {
    // Every ability and every action is allowed, as the frame's page hands them out.
    const { paginator, query: first } = listProps({ resource, records: given, props: scene as never });

    const query = ref<TableQuery>({ ...first, ...(scene?.query as TableQuery | undefined) });
    const asked = ref('');

    // The page the parameters ask for.
    const pages = computed(() => {
        const size = query.value.perPage ?? 10;
        const last = Math.max(1, Math.ceil(given.length / size));
        const page = Math.min(query.value.page ?? 1, last);
        const start = (page - 1) * size;
        return { size, last, page, start, data: given.slice(start, start + size) };
    });
    const records = computed(() => ({
        ...paginator,
        current_page: pages.value.page,
        last_page: pages.value.last,
        per_page: pages.value.size,
        total: given.length,
        from: pages.value.data.length ? pages.value.start + 1 : null,
        to: pages.value.data.length ? pages.value.start + pages.value.data.length : null,
        next_page_url: pages.value.page < pages.value.last ? '?' : null,
        prev_page_url: pages.value.page > 1 ? '?' : null,
        data: pages.value.data,
    }));

    // What the session writes, read back as the page's query.
    const levels = (sort: string | undefined): SortLevel[] =>
        (sort ?? '')
            .split(',')
            .filter(Boolean)
            .map((level) => ({ name: level.replace(/^-/, ''), descending: level.startsWith('-') }));
    const visit = (params: ListParams) => {
        asked.value = new URLSearchParams(
            Object.entries(params)
                .filter(([, value]) => value !== undefined)
                .map(([key, value]) => [key, String(value)]),
        ).toString();
        const filters = Object.fromEntries(
            Object.entries(params)
                .filter(([key]) => key.startsWith('filter['))
                .map(([key, value]) => [key.slice(7, -1), value as FilterValue]),
        );
        const group = params.group;
        query.value = {
            ...query.value,
            search: (params[LIST_SEARCH] as string | undefined) ?? null,
            sort: levels(params.sort as string | undefined),
            group: typeof group === 'string' && group ? levels(group)[0]! : null,
            page: (params.page as number | undefined) ?? 1,
            perPage: (params.per_page as number | undefined) ?? query.value.perPage,
            tab: (params.tab as string | undefined) ?? null,
            locale: (params.locale as string | undefined) ?? query.value.locale,
            filters: params['filter[]'] === '' ? {} : filters,
        };
    };

    // shortcut: the stand-in holds the scene's own groups alone, so another grouping draws no headings (a server sends
    // those of the grouping asked for).
    const groups = computed(() =>
        query.value.group?.name === first.group?.name ? ((scene?.groups as never) ?? null) : null,
    );

    return {
        query,
        records,
        groups,
        asked,
        source: { visit, loading: false },
    };
}
