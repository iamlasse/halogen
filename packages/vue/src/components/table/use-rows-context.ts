import {
    cellState,
    colorClass,
    recordUrl,
    type ActionItem,
    type RecordActionStates,
    type RecordVersions,
    type Records,
    type Resource,
    type ResourceRecord,
} from '@halogenhq/core';
import { actionUrl, actionsOf } from '@halogenhq/core/action-run';
import { ROW_PROPS, type Selection } from '@halogenhq/core/table';
import type { Row } from '@tanstack/vue-table';
import { computed, h, toValue, type ComputedRef, type MaybeRefOrGetter, type VNode } from 'vue';
import { menusOf } from '@/components/actions/shared-menus';
import { isShown, recordActionRun, rowSlots, type SelectedRecords } from '@/components/actions/record-actions';
import RowActions from '@/components/actions/row-actions.vue';
import RowMenuItems from '@/components/actions/row-menu-items.vue';
import RenderHook from '@/components/render-hook.vue';
import {
    forwardToRowLink,
    isRowClick,
    recordColor,
    type RowState,
    type RowsContextValue,
} from '@/components/table/data-table-cells';
import type { EmbeddedTable } from '@/components/table/embedded-table';
import WithSelected from '@/components/table/with-selected.vue';
import type { RowRules } from '@/components/table/use-row-target';
import type { useRowExpansion } from '@/components/table/use-row-expansion';
import { useRowKeyBindings } from '@/lib/use-key-bindings';
import type { ActionRunner } from '@/lib/use-action-runner';
import type { ListFeatures } from '@/lib/table-features';
import { useTranslator } from '@/lib/i18n';

const ROW_ACTIONS_LABELED_FROM = '4xl';

const NO_STATES: Record<string, NonNullable<RecordActionStates[string]>> = {};

type ListRow = Row<ListFeatures, ResourceRecord>;

export type Options = {
    // The list's element, which the shortcuts of its rows look for the focus in.
    list: MaybeRefOrGetter<HTMLElement | null>;
    resource: Resource;
    records: Records;
    recordActions: RecordActionStates;
    recordVersions: RecordVersions;
    // The resource's address, which its records' are under, and the list's own.
    base: string;
    listBase: string;
    panelPath: string;
    embedded?: EmbeddedTable;
    runner: ActionRunner;
    selection: Selection;
    shownRows: ListRow[];
    linkColumns: string[];
    title: string | undefined;
    // A card's links take the focus themselves, since a card has no row to take it.
    cards: boolean;
    infinite: boolean;
    rules: ComputedRef<RowRules>;
    expansion: ReturnType<typeof useRowExpansion>;
    hasRowHooks: boolean;
    // The rows move by their handles, and set what a click on them does aside.
    reordering: boolean;
    // Previews the record whose route key is given in the View modal.
    onPreview: (key: string) => void;
};

// What a list's rows share, which keeps its identity while a visit changes the records alone, and what each row shows
// of its record, which the row compares with what it showed. What the rows only call as the user acts reads the latest.
export function useRowsContext(options: MaybeRefOrGetter<Options>): {
    rows: RowsContextValue;
    stateOf: (row: ListRow) => RowState;
} {
    const t = useTranslator();
    const o = () => toValue(options);

    const runnerFor = (record: ResourceRecord) => {
        const current = o();
        return current.embedded?.runnerFor(record) ?? current.runner;
    };
    const selectableRows = () => {
        const current = o();
        return current.shownRows.filter((row) => current.rules.value.isSelectable(row.original)).map((row) => row.id);
    };

    const tableActions = computed(() => actionsOf(o().resource.table.recordActions));

    const stateOf = (row: ListRow): RowState => {
        const current = o();
        const { embedded, reordering, recordActions, resource, base, rules, expansion } = current;
        const record = row.original;
        const url = embedded?.recordUrl(record) ?? recordUrl(base, resource, record);
        const actions = (!reordering && recordActions[row.id]) || NO_STATES;
        const canSelect = rules.value.isSelectable(record);
        const running = toValue(runnerFor(record).running);
        return {
            key: row.id,
            record,
            url,
            target: reordering ? null : rules.value.rowTarget(record),
            actions,
            running: tableActions.value.some((action) => actionUrl(action, actions, url) === running) ? running : null,
            canSelect,
            canUpdate:
                !reordering && !embedded && resource.table.readOnly !== true && rules.value.allows(record, 'update'),
            clicks: !reordering && rules.value.clicks(record, canSelect),
            expanded: !!expansion.expanded.value[row.id],
        };
    };

    // A row's actions with an icon show it alone, with their label as its name and tooltip, until the table is as wide
    // as `ROW_ACTIONS_LABELED_FROM`, unless they set where their labels show themselves.
    const rowItems = computed<ActionItem[]>(() =>
        o().resource.table.recordActions.map((item): ActionItem =>
            'group' in item ? item : { ...item, labeledFrom: item.labeledFrom ?? ROW_ACTIONS_LABELED_FROM },
        ),
    );
    // The rows' actions take the same slots on every row, which a slot keeps that any row of the page fills. Edit and
    // View only show inline where no row opens its record, as in a table without a record URL.
    const rowsOpenRecords = computed(() =>
        o().records.data.some((record) => o().rules.value.rowTarget(record) !== null),
    );
    const slots = computed(() => rowSlots(rowItems.value, rowsOpenRecords.value));
    const menus = computed(() =>
        [slots.value.primary, slots.value.menu].flatMap((item) => (item ? menusOf(item) : [])),
    );
    const fills = (item: ActionItem | undefined) =>
        !!item &&
        o().records.data.some((record) => isShown(item, o().recordActions[o().rules.value.key(record)] ?? NO_STATES));
    const hasPrimary = computed(() => fills(slots.value.primary));
    const hasMenu = computed(() => fills(slots.value.menu));

    const runOf = ({ actions, record, url, running }: RowState, selected?: SelectedRecords) => {
        const current = o();
        // The row's actions run through the runner of its record, and show as running what it shows.
        const runner: ActionRunner = {
            run: (action, url, trigger, options) => runnerFor(record).run(action, url, trigger, options),
            running,
        };
        return {
            items: rowItems.value,
            states: actions,
            resource: current.resource,
            record,
            recordUrl: url,
            runner,
            selected,
            tableProp: current.embedded?.prop,
        };
    };

    // Those that any row shows.
    const keyed = computed(() =>
        tableActions.value.filter(
            ({ name, keyBindings }) =>
                keyBindings &&
                o().records.data.some((record) => o().recordActions[o().rules.value.key(record)]?.[name]),
        ),
    );
    useRowKeyBindings(
        keyed,
        () => toValue(o().list),
        (key) => {
            const row = o().shownRows.find(({ id }) => id === key);
            const { keys } = o().selection.getSnapshot();
            const selected = { isEmpty: keys.size === 0, keys: () => [...keys] };
            return row ? recordActionRun(runOf(stateOf(row), selected), t) : null;
        },
    );

    const rows = followed(
        computed((): RowsContextValue => {
            const current = o();
            const { selection, resource, expansion, cards, embedded } = current;
            const readsSelection = tableActions.value.some((action) => action.selectedRecordsField);
            // What `show` draws, given the selection where an action of the row reads one.
            const withSelected = (show: (selected?: SelectedRecords) => VNode): VNode =>
                readsSelection
                    ? h(WithSelected, null, {
                          default: ({ isEmpty, keys }: { isEmpty: boolean; keys: () => string[] }) =>
                              show({ isEmpty, keys }),
                      })
                    : show();
            const recordClick = resource.table.recordClick ?? 'page';
            return {
                selection,
                selectRow: (key, isSelected, range) =>
                    selection.toggle(key, isSelected, range ? selectableRows() : undefined),
                choosesOne: embedded?.choosing?.multiple === false,
                linkColumns: current.linkColumns,
                title: current.title,
                withoutLinks: !!embedded?.choosing,
                panelPath: current.panelPath,
                focusableLinks: cards,
                newTab: resource.table.openRecordUrlInNewTab === true,
                columnAction: (row, name, selected) => {
                    const action = tableActions.value.find((candidate) => candidate.name === name);
                    const { states, run } = recordActionRun(runOf(row, selected), t);
                    if (!action || !states[name] || states[name].disabled) return null;
                    return { label: action.label, run: (trigger) => run(action, trigger) };
                },
                readsSelection: (name) =>
                    !!tableActions.value.find((action) => action.name === name)?.selectedRecordsField,
                edit: (row, column) => {
                    const latest = o();
                    if (!row.canUpdate || cellState(row.record, column.name)?.disabled === true) return null;
                    return {
                        url: `${recordUrl(latest.listBase, latest.resource, row.record)}/columns/${encodeURIComponent(column.name)}`,
                        optionsUrl: `${latest.listBase}/columns/${encodeURIComponent(column.name)}/options`,
                        slug: latest.resource.slug,
                        keyName: latest.resource.recordRouteKeyName,
                        key: row.key,
                        // A write that waited for another sends the version that the latest visit brought.
                        version: () => o().recordVersions[row.key],
                        // A reload of every page that the list joined would lose its scroll, so the write reloads its row.
                        only: latest.infinite ? ROW_PROPS : undefined,
                    };
                },
                expandToggle: expansion.expandToggle,
                expansion: expansion.expansion,
                actions: (row, inline) => {
                    const actions = withSelected((selected) =>
                        h(RowActions, {
                            ...runOf(row, selected),
                            view: 'link',
                            slots: slots.value,
                            reserved: { primary: hasPrimary.value, menu: hasMenu.value },
                            inline: !!inline,
                        }),
                    );
                    if (!current.hasRowHooks) return actions;
                    return h('div', { class: 'flex items-center justify-end gap-3' }, [
                        h(RenderHook, { hook: 'tableRecordActionsBefore', recordKey: row.key }),
                        actions,
                        h(RenderHook, { hook: 'tableRecordActionsAfter', recordKey: row.key }),
                    ]);
                },
                menus: menus.value,
                menuItems: (row, group, trigger) =>
                    withSelected((selected) => h(RowMenuItems, { ...runOf(row, selected), group, trigger })),
                expands: expansion.expands,
                tint: (record, index) => {
                    const color = recordColor(record);
                    if (color) return colorClass(color, 'tint');
                    return resource.table.striped && index % 2 === 1 ? 'bg-inset' : undefined;
                },
                click: (event, row) => {
                    if (recordClick === 'page') return forwardToRowLink(event);
                    if (event.type !== 'click' || !isRowClick(event) || !row.clicks) return;
                    if (recordClick === 'select') selection.toggleRow(row.key);
                    else if (recordClick === 'expand') expansion.toggleExpanded(row.key);
                    else o().onPreview(row.key);
                },
            };
        }),
    );

    return { rows, stateOf };
}

// A plain object that reads through `source`, so that a cell's reads of it follow the rows as their records change.
// (Vue's own `toReactive` is in a package this one doesn't name.)
function followed<T extends object>(source: ComputedRef<T>): T {
    return new Proxy({} as T, {
        get: (_target, key) => source.value[key as keyof T],
        has: (_target, key) => key in source.value,
        ownKeys: () => Reflect.ownKeys(source.value),
        getOwnPropertyDescriptor: (_target, key) => Object.getOwnPropertyDescriptor(source.value, key),
    });
}
