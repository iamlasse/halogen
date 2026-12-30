<script setup lang="ts">
import {
    listUrl,
    type Action,
    type BulkActionNames,
    type RecordActionState,
    type Records,
    type Resource,
    type TableQuery,
} from '@halogenhq/core';
import { offerContext } from '@halogenhq/core/assistant-context';
import { actionsOf, linkedAction, optimisticRows, type RunOptions } from '@halogenhq/core/action-run';
import {
    bulkActionUrl,
    bulkSelection,
    recordsTotal,
    selectionCount,
    type Selection,
} from '@halogenhq/core/table';

// Core keeps these two internal (they never surface through '@halogenhq/core/table'),
// so the bar carries its own copies of their exact branches, typed structurally.
function isInSelection(
    // `selectionCount`'s parameter: the snapshot's type, without importing
    // the internal name. The snapshot's keys are a Set; `except` an array.
    { keys, allMatching, except }: Parameters<typeof selectionCount>[0],
    key: string,
): boolean {
    return allMatching ? !except.includes(key) : keys.has(key);
}

function isOfferedOnPage(builtin: string | undefined, name: string, allowed: BulkActionNames): boolean {
    if (builtin !== 'restore' && builtin !== 'force-delete' && builtin !== 'delete') return true;
    const pages = Object.values(allowed);
    return pages.length === 0 || pages.some((names) => names.includes(name));
}
import { computed, h, toValue, watch, type VNode } from 'vue';
import ActionGroupMenu from '@/components/actions/action-group-menu.vue';
import ActionMenuItem from '@/components/actions/action-menu-item.vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import { actionLabel, builtinName } from '@/components/actions/builtin-actions';
import { isDestructive, linkedOnNone, useResourceActions } from '@/components/actions/header-actions';
import SelectionBar from '@/components/patterns/selection-bar.vue';
import Toolbar, { type ToolbarItem } from '@/components/patterns/toolbar.vue';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import type { ActionRunner } from '@/lib/use-action-runner';
import { useActionLink } from '@/lib/use-action-link';
import { useSnapshot } from '@/lib/use-snapshot';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';
import { toast } from '@/lib/toast';

const NO_STATE: RecordActionState = {};

// The selection bar takes the toolbar's row, as tall as it is, so that selecting a row never moves the rows. A row
// deselected once every matching record is selected goes in the run's `except`. A bulk action that requires versions
// sends each selected row's version as its page showed it, so that the server rejects a record changed since; every
// matching record carries none, so such an action stays disabled while they are all selected.
const {
    selection,
    resource,
    records,
    query,
    // Of a table that another page embeds, such as a relation manager's, in place of the list's own.
    url: embeddedUrl,
    runner,
    // By the name of each toolbar action that runs on no record.
    states,
    // By the record's route key.
    allowed,
    // The page prop of a table that another page embeds, such as a relation manager's, whose rows show an optimistic
    // bulk action's outcome. A list's rows are the page's own `records`.
    tableProp,
} = defineProps<{
    selection: Selection;
    resource: Resource;
    records: Records;
    query: TableQuery;
    url?: string;
    runner: ActionRunner;
    states: Record<string, RecordActionState>;
    allowed: BulkActionNames;
    tableProp?: string;
}>();

// Moves the focus, since the selection bar, with its count and Clear, is gone.
const emit = defineEmits<{ deselected: [] }>();

const t = useTranslator();
const panel = usePanel();
const plural = new Intl.PluralRules(panel.value.locale);
const base = computed(() => embeddedUrl ?? listUrl(panel.value.path, resource));
const resourceActions = useResourceActions(resource, runner, embeddedUrl);
const shown = useSnapshot(selection, (snapshot) => snapshot);
const total = computed(() => recordsTotal(records, resource.table.countLimit));
const count = computed(() => selectionCount(shown.value, total.value));
// A list's selection is a chip of the assistant's, off until the user turns it on, which shares the selection as it
// is when the message goes. Its words stay as the selection changes, so that the chip stays as the user set it.
watch(
    () => count.value > 0 && tableProp === undefined,
    (isShared, _, onCleanup) => {
        if (!isShared) return;
        const { slug, pluralModelLabel } = resource;
        onCleanup(
            offerContext({
                type: 'selection',
                resource: slug,
                label: t('assistant.context.selection', { label: pluralModelLabel }),
                read: () => ({
                    type: 'selection' as const,
                    resource: slug,
                    selection: bulkSelection(selection.getSnapshot()),
                    query: window.location.search.slice(1),
                }),
            }),
        );
    },
    { immediate: true },
);

// The model's labels are its singular and its plural, so a locale's other plural forms take the plural.
const label = (count: number) =>
    t('table.records', {
        count,
        label: plural.select(count) === 'one' ? resource.modelLabel : resource.pluralModelLabel,
    });

const url = (action: Action) => bulkActionUrl(base.value, action, query, shown.value.allMatching);
const run = (action: Action, trigger: HTMLElement | null, chosen = shown.value) => {
    const { allMatching, except, keys } = chosen;
    const count = selectionCount(chosen, total.value);
    if (action.resourceAction) {
        const denial = states[action.name]?.authorizationNotification;
        if (denial) return void toast({ status: 'danger', title: denial });
        return resourceActions.run(action, trigger);
    }
    // The bulk export opens the export's dialog, whose file holds the selection, or every matching record.
    if (builtinName(action) === 'export') {
        return resourceActions.exportSelection(allMatching ? { except, count } : { keys: [...keys], count });
    }
    const options: RunOptions = {
        selection: bulkSelection(chosen, action.requiresVersion ? selection.versions() : undefined),
        // A modal without a heading of its own names what the action runs on, and the built-in delete what goes.
        heading: action.modalHeading
            ? undefined
            : t('actions.modal.heading_records', {
                  label: actionLabel(action, t, true),
                  records: label(count),
              }),
        onSuccess: () => {
            if (!action.deselectRecordsAfterCompletion) return;
            selection.clear();
            emit('deselected');
        },
    };
    if (action.optimistic) {
        options.optimistic = optimisticRows(
            resource.recordRouteKeyName,
            (key) => isInSelection(chosen, key) && (allowed[key]?.includes(action.name) ?? false),
            action.optimistic,
            tableProp,
        );
    }
    if (builtinName(action) === 'delete') {
        options.heading = t('table.bulk_delete.heading', { records: label(count) });
        options.description = t('table.bulk_delete.description', { label: resource.pluralModelLabel });
        options.submit = t('table.bulk_delete.submit', { records: label(count) });
    }
    runner.run(action, url(action), trigger, options);
};
// A list's address may name one of the toolbar's actions, with the keys of the records that a bulk action runs on.
// The list selects those, so that the user sees them, and may go on with them after a cancel.
useActionLink((link) => {
    if (embeddedUrl !== undefined) return false;
    const actions = actionsOf(resource.table.toolbarActions);
    const ownActions = actions.filter((action) => action.resourceAction);
    const bulk = actions.find((action) => action.name === link.action && !action.resourceAction);
    if (bulk && link.records.length > 0) {
        selection.selectOnly(link.records, link.versions);
        run(linkedAction(bulk), null, selection.getSnapshot());
        return true;
    }
    const action = linkedOnNone(link, ownActions, states);
    if (action) run(action, null);
    return action !== undefined;
});
const isRunning = (action: Action) =>
    action.resourceAction ? resourceActions.isRunning(action) : toValue(runner.running) === url(action);
const rowsOnly = computed<RecordActionState>(() => ({
    disabled: true,
    tooltip: t('table.selection.rows_only'),
}));
const selectedState = (action: Action) =>
    shown.value.allMatching && action.requiresVersion ? rowsOnly.value : NO_STATE;

const canSelectAll = computed(() => {
    const pageCount = records.data.length;
    // The bar offers every matching record only when a bulk action may run on that many.
    const { selectCurrentPageOnly, maxSelectableRecords } = resource.table;
    return (
        !shown.value.allMatching &&
        !selectCurrentPageOnly &&
        total.value !== null &&
        total.value > pageCount &&
        total.value <= maxSelectableRecords &&
        shown.value.page === 'all'
    );
});

// A toolbar's action is the row's height, and a bulk action the small one, which the selection bar pads. A bulk
// action is outlined, as a page's secondary actions are, and its confirmation is what fills the danger color.
const actionItem = (action: Action, state: RecordActionState, bulk: boolean): ToolbarItem => ({
    key: action.name,
    control: () =>
        h(ActionTrigger, {
            action: bulk
                ? { ...action, size: action.size ?? 'sm', outlined: true }
                : { ...action, size: action.size ?? 'md' },
            state,
            view: 'button',
            bulk,
            running: isRunning(action),
            onRun: (element: HTMLElement) => run(action, element),
        }),
    menuItem: () =>
        h(ActionMenuItem, {
            action,
            state,
            bulk,
            running: isRunning(action),
            onRun: () => run(action, null),
        }),
});

// With nothing selected, the actions that run on no record show when the user may run them.
const items = computed<ToolbarItem[]>(() => {
    const own = (action: Action) => (action.resourceAction && states[action.name] ? [action] : []);
    return resource.table.toolbarActions.flatMap((item, index): ToolbarItem[] => {
        const actions = 'group' in item ? actionsOf(item.group) : [item];
        const shownActions = actions.flatMap(own);
        // A group of bulk actions too gives its bulk actions to the selection bar, and its others to the toolbar.
        if (!('group' in item) || !actions.every((action) => action.resourceAction))
            return shownActions.map((action) => actionItem(action, states[action.name], false));
        if (!shownActions.length) return [];
        return [
            {
                key: `group-${index}`,
                control: () =>
                    h(ActionGroupMenu, {
                        group: { ...item, size: item.size ?? 'md' },
                        states,
                        running: actions.find(isRunning)?.name,
                        onRun: (action: Action, trigger: HTMLElement | null) => run(action, trigger),
                    }),
                menuItem: () =>
                    h(DropdownMenuGroup, null, [
                        ...(item.label ? [h(DropdownMenuLabel, null, { default: () => item.label })] : []),
                        ...shownActions.map((action) => actionItem(action, states[action.name], false).menuItem()),
                    ]),
            },
        ];
    });
});

const bulkActions = computed(() => {
    const offered = actionsOf(resource.table.toolbarActions).filter(
        (action) => !action.resourceAction && isOfferedOnPage(builtinName(action), action.name, allowed),
    );
    // The destructive actions come last, as in a page's header.
    return [
        ...offered.filter((action) => !isDestructive(action)),
        ...offered.filter((action) => isDestructive(action)),
    ];
});
const bulkItems = computed<ToolbarItem[]>(() =>
    bulkActions.value.map((action) => actionItem(action, selectedState(action), true)),
);

const countText = computed(() => {
    const { allMatching, except } = shown.value;
    if (!allMatching) return t('table.selection.count', { count: count.value });
    return except.length && total.value !== null
        ? t('table.selection.all_matching_except', { count: count.value, records: label(total.value) })
        : t('table.selection.all_matching', { records: label(count.value) });
});
const selectAll = computed(() =>
    canSelectAll.value
        ? {
              label: t('table.selection.select_all', { records: label(total.value ?? 0) }),
              onSelect: selection.selectAll,
          }
        : undefined,
);
const clear = () => {
    selection.clear();
    emit('deselected');
};
</script>

<template>
    <template v-if="count === 0">
        <Toolbar v-if="items.length > 0" :items="items" :label="t('table.actions.label')" class="flex-1 justify-end" />
    </template>
    <SelectionBar
        v-else
        class="flex-1"
        :label="t('table.selection.bar', { label: resource.pluralModelLabel })"
        :count="countText"
        :select-all="selectAll"
        :actions="bulkItems"
        :on-clear="clear"
    />
    <component :is="resourceActions.dialog" />
</template>
