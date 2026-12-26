import type { ResourceRecord } from '@halogenhq/core';
import type { HeldSelection } from '@halogenhq/core/table';
import type { VNode } from 'vue';
import type { ActionRunner } from '@/lib/use-action-runner';

// A list embedded in another page, such as a relation manager's: its records are a prop of that page.
export type EmbeddedTable = {
    namespace: string;
    prop: string;
    withoutPagination?: boolean;
    // No search, filters, View or chips: the table, its sort and its pages alone, as an answer in a narrow panel shows.
    withoutToolbar?: boolean;
    recordUrl: (record: ResourceRecord) => string;
    runnerFor: (record: ResourceRecord) => ActionRunner;
    url: string;
    runner: ActionRunner;
    // The embedding page's own actions for the table, as a relation manager's header actions: a toolbar that fills the
    // room it gets, between the search and Filters, or on a narrow list in a row of its own above them.
    actions?: VNode | VNode[];
    choosing?: ChoosingTable;
    // Its heading's level under the embedding page's own headings.
    headingLevel?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
};

// A table in a modal that chooses a record of it.
export type ChoosingTable = {
    multiple: boolean;
    held: HeldSelection;
};
