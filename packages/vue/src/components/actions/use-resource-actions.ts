import { type Action, type Resource } from '@halogenhq/core';
import { ref, toValue, type Ref } from 'vue';
import { builtinName } from '@/components/actions/builtin-actions';
import type { ActionRunner } from '@/lib/use-action-runner';
import { usePanel } from '@/lib/panel-context';

// Every matching record without `keys`.
export type ExportSelection = { keys?: string[]; except?: string[]; count?: number };

export type ResourceActionRunner = {
    run: (action: Action, trigger: HTMLElement | null) => void;
    isRunning: (action: Action) => boolean;
    exportSelection: (selection: ExportSelection) => void;
    // Whether the import's dialog is open, or `undefined` until it first opens.
    importing: Ref<boolean | undefined>;
    // The records of the export's open dialog, `null` once it closes, or `undefined` until it first opens.
    exporting: Ref<ExportSelection | null | undefined>;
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
    return {
        run,
        isRunning: (action: Action) => toValue(runner.running) === actionUrl(action),
        exportSelection: (selection) => (exporting.value = selection),
        importing,
        exporting,
    };
}
