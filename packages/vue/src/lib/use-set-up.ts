import { isConfirmationRequired } from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { computed, watch, type MaybeRefOrGetter, type Ref } from 'vue';
import { useJson } from '@/lib/http';

// What a dialog asks for as it opens. A user who hasn't confirmed it's them recently goes to the confirm page before
// they enter anything.
export function useSetUp<T>(url: MaybeRefOrGetter<string | null>, confirmUrl: string) {
    const { data, error, reload } = useJson<T>(url);
    const confirms = computed(() => isConfirmationRequired(error.value));
    watch(confirms, (needed) => {
        if (needed) void router.visit(confirmUrl);
    });
    return {
        data: data as Readonly<Ref<T | undefined>>,
        failed: computed(() => error.value !== undefined && !confirms.value),
        reload,
    };
}
