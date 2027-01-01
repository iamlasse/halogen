import type { ResourceRecord } from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { reactive } from 'vue';

// The harness has no server and lets no visit leave it (`main.ts`). On the panel a cell's write shows at once, by the
// visit's own optimistic function over the page's records; here that function runs over the row alone, and what it
// gives back is what the cell shows, until the harness reloads. A write the panel would not show at once (a column
// marked `withoutOptimistic`) is not shown at once here either.
//
// shortcut: stands in for a server that accepts every write; a refusal and its rollback are not drawn here, and need
// the live host.
type Write = {
    record: ResourceRecord;
    // The visit's own, once the write was sent: what the page's records would read at once.
    patch?: (page: unknown) => unknown;
};

const written = reactive(new Map<string, Write>());

// What the cell at `url` last wrote, as the row would read after it, or `undefined` when nothing was written.
export function writtenAt(url: string): ResourceRecord | undefined {
    const { record, patch } = written.get(url) ?? {};
    if (!patch) return undefined;
    const page = { records: { data: [record] } };
    return (patch(page) as { records: { data: ResourceRecord[] } }).records.data[0];
}

// Takes a column write's URL with the row it writes, so that a later visit to that URL can be shown.
export function expectWrite(url: string, record: ResourceRecord): void {
    if (!written.has(url)) written.set(url, { record });
}

// Follows the column writes the fixtures send.
export function followCellWrites(): void {
    router.on('before', ({ detail: { visit } }) => {
        // A visit's URL is absolute; a cell's is the path and query alone.
        const { pathname, search } = new URL(String(visit.url), 'http://localhost');
        const url = pathname + search;
        if (visit.method !== 'patch' || !visit.optimistic || !written.has(url)) return;
        written.set(url, { record: written.get(url)!.record, patch: visit.optimistic as (page: unknown) => unknown });
    });
}
