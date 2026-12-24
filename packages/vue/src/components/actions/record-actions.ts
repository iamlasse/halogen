import {
    recordKey,
    recordTitle,
    type Action,
    type RecordActionState,
    type Resource,
    type ResourceRecord,
    type Translator,
} from '@halogenhq/core';
import { actionsOf, actionUrl, optimisticRows, type RunOptions } from '@halogenhq/core/action-run';
import { builtinName } from '@/components/actions/builtin-actions';
import { toast } from '@/lib/toast';
import type { ActionRun } from '@/lib/use-key-bindings';

// Whether any record is selected, which the action's trigger shows, and the records' keys as the action runs.
export type SelectedRecords = { isEmpty: boolean; keys: () => string[] };

export const NONE_SELECTED: SelectedRecords = { isEmpty: true, keys: () => [] };

export type RecordRunProps = {
    // Such as the table's `recordActions`.
    items: Action[];
    // By the action's name. The record doesn't show an action without a state.
    states: Record<string, RecordActionState>;
    resource: Resource;
    record: ResourceRecord;
    // The record's actions run under it.
    recordUrl: string;
    // The actions that run on no record, such as a page header's, run under it.
    resourceUrl?: string;
    runner: {
        run: (action: Action, url: string, trigger: HTMLElement | null, options?: RunOptions) => void;
        running: string | null;
    };
    // For an action that reads the table's selection.
    selected?: SelectedRecords;
    // The page prop of a table that another page embeds, whose row shows an optimistic action's outcome.
    tableProp?: string;
};

// An action that reads the table's selection posts the selected records' keys in its input, and waits, disabled with a
// hint, until records are selected.
export function recordActionRun(
    {
        items,
        states: given,
        resource,
        record,
        recordUrl,
        resourceUrl,
        runner,
        selected = NONE_SELECTED,
        tableProp,
    }: RecordRunProps,
    t: Translator,
): ActionRun {
    const states = selected.isEmpty ? awaitingSelection(given, actionsOf(items), t) : given;
    const url = (action: Action) => actionUrl(action, states, recordUrl, resourceUrl);
    const run = (action: Action, trigger: HTMLElement | null) => {
        const denial = states[action.name]?.authorizationNotification;
        if (denial) return void toast({ status: 'danger', title: denial });
        const field = action.selectedRecordsField;
        const options = {
            ...wording(action, resource, record, t),
            key: action.resourceAction && resourceUrl ? undefined : recordKey(resource, record),
            version: states[action.name]?.version,
            optimistic: optimisticRow(
                resource,
                record,
                states[action.name]?.optimistic ?? action.optimistic,
                tableProp,
            ),
        };
        runner.run(action, url(action), trigger, field ? { ...options, input: { [field]: selected.keys() } } : options);
    };
    const running = actionsOf(items).find((action) => runner.running === url(action))?.name;
    return { states, run, running };
}

// What an optimistic action shows at once: the record's own patch from its state, or else the action's, over the row's
// values.
function optimisticRow(
    resource: Resource,
    record: ResourceRecord,
    patch: RecordActionState['optimistic'],
    tableProp: string | undefined,
): RunOptions['optimistic'] {
    if (!patch) return undefined;
    const keyName = resource.recordRouteKeyName;
    const key = String(record[keyName]);
    return optimisticRows(keyName, (each) => each === key, patch, tableProp);
}

// An action that reads the selection is disabled while nothing is selected.
function awaitingSelection(
    states: Record<string, RecordActionState>,
    actions: Action[],
    t: Translator,
): Record<string, RecordActionState> {
    const waiting = actions.filter((action) => action.selectedRecordsField && states[action.name]);
    if (waiting.length === 0) return states;
    const hint = { disabled: true, tooltip: t('table.selection.none') };
    return {
        ...states,
        ...Object.fromEntries(waiting.map((action) => [action.name, { ...states[action.name], ...hint }])),
    };
}

// The built-in Delete's says what goes, with a button that names it.
function wording(action: Action, resource: Resource, record: ResourceRecord, t: Translator): RunOptions {
    const title = recordTitle(resource, record);
    if (builtinName(action) !== 'delete') return { record: title };
    return {
        heading: t('table.delete.heading', { title }),
        description: t('table.delete.description', { label: resource.modelLabel }),
        submit: t('table.delete.submit', { label: resource.modelLabel }),
    };
}
