import type { Records } from '@halogenhq/core';
import { computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter } from 'vue';

// The records of the list around a cell. How long ago a moment was counts again as a response brings them, even in a row
// that doesn't render since its record is the same.
export const RECORDS: InjectionKey<ComputedRef<Records | null>> = Symbol('halogen-records');

export function provideRecords(records: MaybeRefOrGetter<Records | null>): void {
    provide(
        RECORDS,
        computed(() => toValue(records)),
    );
}

// Reading its value inside a computed is what makes the reader count again as the records change.
export function useRecords(): ComputedRef<Records | null> {
    return inject(
        RECORDS,
        computed(() => null),
    );
}
