import type { Action, BuiltinActionName, IconAlias, MessageKey, Translator } from '@halogenhq/core';

export type { BuiltinActionName } from '@halogenhq/core';

// On a record, on the selected records and on none.
const LABELS: Record<BuiltinActionName, MessageKey> = {
    edit: 'actions.edit',
    view: 'actions.view',
    delete: 'actions.delete',
    create: 'resources.actions.new',
    attach: 'actions.attach',
    detach: 'actions.detach',
    associate: 'actions.associate',
    dissociate: 'actions.dissociate',
    export: 'table.export',
    import: 'table.import',
    restore: 'actions.restore',
    'force-delete': 'actions.force_delete',
};
const BULK_LABELS: Partial<Record<BuiltinActionName, MessageKey>> = {
    delete: 'table.selection.delete',
    restore: 'table.selection.restore',
    'force-delete': 'table.selection.force_delete',
};

// Bundled rather than loaded as icon chunks, with the place whose icon the panel's `icons` replaces.
export const ACTION_ICONS: Record<BuiltinActionName, IconAlias> = {
    edit: 'editAction',
    view: 'viewAction',
    delete: 'deleteAction',
    create: 'createAction',
    attach: 'attachAction',
    detach: 'detachAction',
    associate: 'associateAction',
    dissociate: 'dissociateAction',
    export: 'exportAction',
    import: 'importAction',
    restore: 'restoreAction',
    'force-delete': 'forceDeleteAction',
};

// `undefined` for one of the host's.
export function builtinName(action: Action): BuiltinActionName | undefined {
    return Object.hasOwn(LABELS, action.name) ? (action.name as BuiltinActionName) : undefined;
}

// A built-in action's label is in the panel's own words, a create's with `modelLabel`.
export function actionLabel(action: Action, t: Translator, bulk = false, modelLabel?: string) {
    const builtin = builtinName(action);
    if (!builtin) return action.label;
    if (builtin === 'create') return modelLabel === undefined ? action.label : t(LABELS.create, { label: modelLabel });
    return t((bulk && BULK_LABELS[builtin]) || LABELS[builtin]);
}
