import type { InjectionKey, Ref } from 'vue';
import type { FooterSummaries } from '@/components/table/data-table-summary';

// What a list's page loads after its rows, each on its own, so that it renders what shows it and not the list.
// `undefined` until the page brings it, `null` once it brings none.
export const TAB_COUNTS: InjectionKey<Ref<Record<string, number> | null | undefined>> = Symbol('halogen-tab-counts');
export const SUMMARIES: InjectionKey<Ref<FooterSummaries | null | undefined>> = Symbol('halogen-summaries');
