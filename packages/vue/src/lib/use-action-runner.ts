import { afterWrites, type Action, type ActionItem } from '@halogenhq/core';
import { createActionRun, opensModal, type RunOptions } from '@halogenhq/core/action-run';
import { computed, h, ref, type MaybeRefOrGetter, type VNode } from 'vue';
import ActionModal from '@/components/actions/action-modal.vue';
import ViewModal from '@/components/actions/view-modal.vue';
import { startAction } from '@/components/actions/action-chunks';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import { useActionLink } from '@/lib/use-action-link';
import { useSnapshot } from '@/lib/use-snapshot';

// Who owns the actions whose modals' file fields upload: a resource, by its slug, or a schema page, by its path.
export type UploadOwner = { resource: string } | { page: string };

export type RunnerOptions = {
    // The resource, or the page, whose actions run, which a run invalidates the cached pages of.
    slug: string;
    // The resource's URL, or a relation manager's, under which the modals read their records (`action-modal`) and
    // their relationship selects search.
    resourceUrl: string;
    // The record actions that the page's address may name.
    deepLinks?: ActionItem[];
    // Who owns the actions, for whom their modals' file fields upload; without it they upload nothing.
    uploads?: UploadOwner;
    // What each run takes where its own options set nothing, such as a table widget's, whose runs reload its prop.
    defaults?: RunOptions;
};

// The runner of the actions that a record's triggers call, as the rows of a list hand each row's record.
export type ActionRunner = Pick<ReturnType<typeof useActionRunner>, 'run'> & {
    // The endpoint of the action that runs, which a list's runner gives as a ref that follows its state.
    running: MaybeRefOrGetter<string | null>;
    // The modal of the action that the user opened, which the page renders once, where react's runner hands its
    // `modal` node.
    modal: MaybeRefOrGetter<VNode | null>;
};

// Where the user opened a modal from: its trigger, with the trigger's row or card, the list that holds it and its
// place among the list's records, which a run may take away.
type Origin = { trigger: HTMLElement | null; scope: HTMLElement | null; list: HTMLElement | null; index: number };

const NOWHERE: Origin = { trigger: null, scope: null, list: null, index: -1 };

// The runner of the actions of the resource or the page `slug`. A run invalidates its cached pages, and the server's
// toast tells how it went. It holds the one modal that its actions open, which the page renders once — the modal
// lives with the page rather than with its trigger, whose place a run may take away.
export function useActionRunner({ slug, resourceUrl, deepLinks, uploads: _uploads, defaults }: RunnerOptions) {
    const t = useTranslator();
    const options = { slug, resourceUrl, deepLinks, defaults, t, notify: toast, onOpen: startAction };
    const session = createActionRun(options);
    session.setOptions(options);
    const snapshot = useSnapshot(session, (state) => state);
    const origin = ref<Origin>(NOWHERE);
    useActionLink(session.openLink);

    const run = (action: Action, url: string, trigger: HTMLElement | null, given?: RunOptions) => {
        if (opensModal(action)) origin.value = originOf(trigger);
        session.run(action, url, given);
    };

    // The props of either modal: the URL it opens or runs, and where the focus goes once it closes.
    const opened = computed(() => snapshot.value.opened);
    const shared = computed(() => {
        if (!opened.value) return undefined;
        return {
            url: opened.value.url,
            open: snapshot.value.open,
            'onUpdate:open': session.setOpen,
            // A menu item that opened the modal is gone by then, so the focus returns to the menu's trigger.
            finalFocus: () => (origin.value.trigger?.isConnected ? origin.value.trigger : nearest(origin.value)),
            onClosed: () => {
                refocus(origin.value);
                if (origin.value.scope)
                    void afterWrites().then(() => requestAnimationFrame(() => refocus(origin.value)));
            },
        };
    });

    // The one modal the page renders once: an action that shows its page in a modal opens the view modal, and the
    // rest open the action's own. Fresh nodes on each open — a cached vnode cannot mount twice.
    const modal = computed<VNode | null>(() => {
        const current = opened.value;
        const props = shared.value;
        if (!current || !props) return null;
        // The view modal opens through its `update:open`; the action modal reads its `onOpenChange` prop instead.
        const { 'onUpdate:open': _onUpdate, url: _url, ...focus } = props;
        return current.action.inModal
            ? h(ViewModal, {
                  ...props,
                  resourceUrl,
                  recordKey: current.options.key ?? '',
              })
            : h(ActionModal, {
                  ...focus,
                  url: current.url,
                  action: current.action,
                  name: current.action.name,
                  resourceUrl,
                  slug,
                  uploads: _uploads,
                  options: current.options,
                  onOpenChange: session.setOpen,
              });
    });

    return { run, running: computed(() => snapshot.value.running), opened, shared, modal };
}

function originOf(trigger: HTMLElement | null): Origin {
    const scope = trigger?.closest<HTMLElement>('[data-record-row]') ?? null;
    const list = scope?.closest<HTMLElement>('[data-halogen-table]') ?? null;
    const rows = list?.querySelectorAll('[data-record-row]');
    return { trigger, scope, list, index: (rows && Array.prototype.indexOf.call(rows, scope)) || -1 };
}

// Takes back the focus that the page dropped as the trigger went, unless the user has moved it, or the list has gone.
function refocus(origin: Origin) {
    if (document.activeElement !== document.body || origin.list?.isConnected === false) return;
    nearest(origin)?.focus();
}

// Where the focus goes once a modal closes when its trigger is gone: the first control of the trigger's row or card,
// or of the one now at its place, which followed the one that went, or else the last, or else the table's caption.
function nearest({ scope, list, index }: Origin): HTMLElement | null {
    const caption = (within: Element | null) => within?.querySelector<HTMLElement>('caption') ?? null;
    if (scope?.isConnected) return firstControl(scope) ?? caption(list);
    const records = list ?? document.querySelector<HTMLElement>('[data-halogen-table]:has(caption)');
    if (!records) return null;
    const rows = records.querySelectorAll<HTMLElement>('[data-record-row]');
    const row = index >= 0 ? rows[Math.min(index, rows.length - 1)] : undefined;
    return (row && firstControl(row)) ?? caption(records);
}

// The row itself when the keyboard moves along the rows, or else its link to its record, or else its first control.
function firstControl(row: HTMLElement) {
    if (row.hasAttribute('tabindex')) return row;
    return (
        row.querySelector<HTMLElement>('a[href]:not([tabindex="-1"])') ??
        row.querySelector<HTMLElement>('button:not([disabled]), [tabindex="0"]')
    );
}
