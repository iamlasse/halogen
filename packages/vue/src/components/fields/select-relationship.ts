import type { SelectOption, SelectOptionPaginator } from '@halogenhq/core';
import { useAsyncOptions } from '@ui-sdk/vue/async-options';
import { computed, ref, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';
import { getJson } from '@/lib/http';

// Where a relationship select searches, and what it can open: the form that creates or edits a related record, and the
// table it chooses from.
export type Related = {
    url: string;
    preload: boolean;
    params: Record<string, string | string[]>;
    debounce?: number;
    optionForm: { url: string; create: boolean; edit: boolean; label: string; titleAttribute?: string };
    table: { url: string; show: boolean; label: string };
};

// The server filters the records, so the combobox keeps every one it gets. Its first load waits until it opens, or with
// `preload` until it shows. The endpoint sends a page at a time with the total, and the next page loads as the list
// reaches its last option. One that sends a plain list has no more.
export function useRelatedSearch(
    search: Pick<Related, 'url' | 'preload' | 'params' | 'debounce'>,
    initial: MaybeRefOrGetter<SelectOption[]>,
) {
    const opened = ref(search.preload);
    const searched = ref(false);
    const total = ref<number>();
    const found = useAsyncOptions<SelectOption>(
        async (text, { signal, page }) => {
            const answer = await getJson<SelectOption[] | SelectOptionPaginator>(search.url, {
                params: { ...search.params, ...(text === '' ? {} : { search: text }), page: page + 1 },
                signal,
            });
            if (Array.isArray(answer)) {
                total.value = undefined;
                return answer;
            }
            total.value = answer.total;
            return { items: answer.data, hasMore: answer.current_page < answer.last_page };
        },
        { immediate: search.preload, debounce: search.debounce },
    );

    // The options the combobox draws: what the server found once the first load started, and until then what the
    // field already knows.
    const options = computed(() => (opened.value ? found.state.value.items : toValue(initial)));

    const props = computed(() => ({
        items: options.value,
        filter: false as const,
        status: found.state.value.status,
        onLoadMore: found.loadMore,
        onOpenChange: (open: boolean) => {
            if (!open || opened.value) return;
            opened.value = true;
            found.reload();
        },
        onQueryChange: (text: string, details: { reason: string; composing?: boolean }) => {
            if (details.reason !== 'input-change' && details.reason !== 'clear-press') return;
            searched.value = text !== '';
            found.setQuery(text, details);
        },
    }));

    return {
        options,
        opened: opened as Readonly<Ref<boolean>>,
        searched: searched as Readonly<Ref<boolean>>,
        failed: computed(() => found.state.value.status === 'error'),
        total: computed(() => (opened.value ? total.value : undefined)) as ComputedRef<number | undefined>,
        props,
    };
}
