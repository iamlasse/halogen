import type { ColumnSummaries } from '@halogenhq/core';

// Without `all` while the list's page waits for it.
// Upstream's contract shape (TableSummaries): `all` is present but null when
// the source's page holds only some records; `page` is absent when one page
// holds everything.
export type FooterSummaries = { all?: ColumnSummaries | null; page?: ColumnSummaries };

// The props keep the column's alignment and its pinned place.
export type SummaryCell = { id: string; props: Record<string, unknown> };
