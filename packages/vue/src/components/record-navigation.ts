// The contract's `RecordNavigation`, which the fork's contract v1 predates — it joins with the contract sync (the
// promotedFilters precedent).
export type RecordNavigation = {
    // The route key of the record after it, or none for the last.
    next: string | null;
    // The record's place in the list, from 1, or none for a record that the list doesn't match and one past the
    // records that the backend counts.
    position: number | null;
    // The route key of the record before it, or none for the first.
    previous: string | null;
    // How many records the list matches, or none for more than the backend counts: the table's count limit, and
    // 10,000 at most.
    total: number | null;
};
