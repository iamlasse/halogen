import type { Action, ActionGroup, ActionItem, BuiltinActionName, RecordActionState, Resource } from '@halogenhq/core';
import { actionsOf, linkedAction } from '@halogenhq/core/action-run';
import type { ActionLink } from '@halogenhq/core/action-link';
import { computed, ref, toValue, type ComputedRef, type VNode } from 'vue';
import { builtinName } from '@/components/actions/builtin-actions';
import type { ActionRunner } from '@/lib/use-action-runner';
import { usePanel } from '@/lib/panel-context';

// Which action is filled: none, as on a form's page, whose Save is; the built-in action of that name when the page
// shows it; or with `auto`, the first action that the schema fills with a colour.
export type PrimaryChoice = 'none' | 'auto' | BuiltinActionName;

export type HeaderSlots = { primary?: Action; rest: ActionItem[]; folded: ActionGroup[]; destructive: Action[] };

export function isDestructive(action: Action): boolean {
    const builtin = builtinName(action);
    return action.color === 'danger' || builtin === 'delete' || builtin === 'force-delete';
}

// A group that sets nothing of its trigger would draw a second ellipsis beside the header's "More", so its actions join
// that menu as a section instead.
export function isFolded(item: ActionItem): item is ActionGroup {
    if (!('group' in item)) return false;
    const { label, icon, view, tooltip, badge, color, buttonGroup } = item;
    return !label && !icon && !view && !tooltip && !badge && !color && !buttonGroup;
}

// The destructive actions go apart, at the end of the "More" menu, rather than beside the page's other actions (U8).
export function headerSlots(
    items: ActionItem[],
    isShown: (action: Action) => boolean,
    choice: PrimaryChoice,
): HeaderSlots {
    const shown = items.filter((item) => ('group' in item ? actionsOf(item.group).some(isShown) : isShown(item)));
    const destructive = shown.filter((item): item is Action => !('group' in item) && isDestructive(item));
    const candidates = shown.filter(
        (item): item is Action => !('group' in item) && !isDestructive(item) && (item.view ?? 'button') === 'button',
    );
    const primary =
        choice === 'none'
            ? undefined
            : (candidates.find((action) => builtinName(action) === choice) ??
              candidates.find((action) => !!action.color && !action.outlined));
    const folded = shown.filter(isFolded);
    const rest = shown.filter(
        (item) => item !== primary && !destructive.includes(item as Action) && !folded.includes(item as ActionGroup),
    );
    return { primary, rest, folded, destructive };
}

// The one of `actions`, of those that run on no record, that `link` names and the user may run.
export function linkedOnNone(link: ActionLink, actions: Action[], states: Record<string, RecordActionState>) {
    if (link.record !== null || link.records.length > 0) return undefined;
    const action = actions.find((action) => action.name === link.action);
    const state = action && states[action.name];
    return state && !state.disabled && state.url === undefined ? linkedAction(action) : undefined;
}

// Every matching record without `keys`.
export type ExportSelection = { keys?: string[]; except?: string[]; count?: number };

export type ResourceActionRunner = {
    run: (action: Action, trigger: HTMLElement | null) => void;
    isRunning: (action: Action) => boolean;
    exportSelection: (selection: ExportSelection) => void;
    // The page renders the import's and the export's dialogs once.
    dialog: ComputedRef<VNode | null>;
};

// The export is a write, so that no cross-site page can start one: the server sends the browser to a one-time link that
// downloads the file and leaves the page as it is, or back with a toast when the export is queued or refused. It holds
// what the list shows, so it starts at the list's own address. A relation manager's export and import run under its own
// `url`.
export function useResourceActions(resource: Resource, runner: ActionRunner, url?: string): ResourceActionRunner {
    const panel = usePanel();
    const base = url ?? `${panel.value.path}/${resource.slug}`;
    // Whether the import's dialog is open, or `undefined` until it first opens.
    const importing = ref<boolean>();
    // The records of the export's open dialog, `null` once it closes, or `undefined` until it first opens.
    const exporting = ref<ExportSelection | null>();
    const actionUrl = (action: Action) => `${base}/actions/${encodeURIComponent(action.name)}`;
    const run = (action: Action, trigger: HTMLElement | null) => {
        switch (builtinName(action)) {
            case 'export':
                exporting.value = {};
                return;
            case 'import':
                importing.value = true;
                return;
            default:
                runner.run(action, actionUrl(action), trigger);
        }
    };
    const isRunning = (action: Action) => toValue(runner.running) === actionUrl(action);
    // shortcut: the import's and the export's dialogs wait for their own batch, so an export or an import opens
    // nothing yet, when `resource.table.importer` or `exporter` is set.
    const dialog = computed<VNode | null>(() => {
        void [importing.value, exporting.value, resource.table.importer, resource.table.exporter];
        return null;
    });
    return { run, isRunning, exportSelection: (selection) => (exporting.value = selection), dialog };
}
