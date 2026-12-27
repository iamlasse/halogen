import type { SavedView, SavedViewWrite, SavedViews, TableLayout } from '@halogenhq/core';
import { activeView } from '@halogenhq/core/table';
import { router } from '@inertiajs/vue3';
import { defineComponent, onMounted, type PropType } from 'vue';

export type Naming = { kind: 'save' } | { kind: 'copy'; view: SavedView } | { kind: 'rename'; view: SavedView };

// Lays the table out as the user's default view does when a visit without a query opens the list with it. It draws
// nothing.
export const SavedViewLayout = defineComponent({
    props: {
        views: { type: Object as PropType<SavedViews>, required: true },
        url: { type: String, required: true },
    },
    emits: { layout: (_layout: TableLayout) => true },
    setup(props, { emit }) {
        onMounted(() => {
            const active = activeView(props.views.views, props.url);
            if (active?.isDefault && active.isOwn && active.state.layout) emit('layout', active.state.layout);
        });
        return () => null;
    },
});

// A partial reload also keeps the server from opening the list with the user's default view.
export function writeSavedView(method: 'post' | 'patch' | 'delete', url: string, data: SavedViewWrite) {
    return new Promise<Record<string, string> | undefined>((resolve) => {
        let failed: Record<string, string> | undefined;
        router.visit(url, {
            method,
            data: { ...data, layout: data.layout && { ...data.layout } },
            only: ['savedViews'],
            preserveState: true,
            preserveScroll: true,
            onError: (errors) => {
                failed = errors;
            },
            onFinish: () => resolve(failed),
        });
    });
}
