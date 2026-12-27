import type { ColumnSummaries } from '@halogenhq/core';

// Without `all` while the list's page waits for it.
export type FooterSummaries = { page?: ColumnSummaries | null; all?: ColumnSummaries };

// The props keep the column's alignment and its pinned place.
export type SummaryCell = { id: string; props: Record<string, unknown> };
