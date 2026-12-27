import type { Ref } from 'vue';

// A plain object that reads through `source`, so that what reads it by name follows `source` as it changes: a cell
// reads the row's state as `row.key`, never `row.value.key`. (Vue's own `toReactive` is in a package this one doesn't
// name.)
export function followed<T extends object>(source: Ref<T>): T {
    return new Proxy({} as T, {
        get: (_target, key) => source.value[key as keyof T],
        has: (_target, key) => key in source.value,
        ownKeys: () => Reflect.ownKeys(source.value),
        getOwnPropertyDescriptor: (_target, key) => Object.getOwnPropertyDescriptor(source.value, key),
    });
}
