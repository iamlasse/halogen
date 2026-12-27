import type { Action } from '@halogenhq/core';
import { opensModal } from '@halogenhq/core/action-run';
import { builtinName } from '@/components/actions/builtin-actions';

// What the actions open, each from a chunk of its own: a list that the user only reads loads none of them.
// shortcut: the confirmation and form modals join with their slices.
export const chunks = {
    view: () => import('@/components/actions/record-view-modal.vue'),
    // It brings the CSV reader and the mapping form.
    import: () => import('@/components/import-dialog.vue'),
    // It brings the columns', the format's and the options' form.
    export: () => import('@/components/export-dialog.vue'),
};

// Starts the code of what `action` opens.
export function startAction(action: Action) {
    const builtin = builtinName(action);
    if (builtin === 'import' || builtin === 'export') return void chunks[builtin]();
    if (!opensModal(action)) return;
    if (action.inModal) return void chunks.view();
}

// For the trigger of `action`: its code starts as a pointer presses the trigger or the focus reaches it, so that the
// click finds it on its way.
export function startsAction(action: Action) {
    const start = () => startAction(action);
    return { onPointerdown: start, onFocus: start };
}
