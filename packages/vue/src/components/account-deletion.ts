// The contract's `AccountDeletionState`, which the fork's contract v1 predates — it joins with the contract sync (the
// promotedFilters precedent).
export type AccountDeletionState = {
    // Why the user may not delete their account, which the section shows in place of its button: the policy's reason,
    // or that the user acts as another. Absent when they may.
    denial?: string;
    // The profile's own URL, where a `DELETE` deletes the account, then logs the user out and leads to the login page.
    url: string;
};
