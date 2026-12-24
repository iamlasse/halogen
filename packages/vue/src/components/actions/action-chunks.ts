import type { Action } from '@halogenhq/core';
import { opensModal } from '@halogenhq/core/action-run';

// What the actions open, each from a chunk of its own: a list that the user only reads loads none of them.
// shortcut: the record's view modal is the only chunk so far — the confirmation and form modals, and the import and
// export dialogs, join with their slices.
export const chunks = {
    view: () => import('@/components/actions/record-view-modal.vue'),
};

// Starts the code of what `action` opens.
export function startAction(action: Action) {
    if (!opensModal(action)) return;
    if (action.inModal) return void chunks.view();
}

// For the trigger of `action`: its code starts as a pointer presses the trigger or the focus reaches it, so that the
// click finds it on its way.
export function startsAction(action: Action) {
    const start = () => startAction(action);
    return { onPointerdown: start, onFocus: start };
}
