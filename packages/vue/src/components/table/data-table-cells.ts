import {
    cellState,
    isColor,
    type Column,
    type Color,
    type RecordActionState,
    type ResourceRecord,
} from '@halogenhq/core';
import { type RowTarget, type Selection, isEditableColumn } from '@halogenhq/core/table';
import type { ActionGroup } from '@halogenhq/core';
import { inject, type InjectionKey, type VNode } from 'vue';
import type { MenuTarget } from '@/components/actions/shared-menus';
import type { SelectedRecords } from '@/components/actions/record-actions';
import type { CellEdit } from '@/components/columns/cell-write';

// The cells of a list's rows and cards: a schema column's, which holds its row's link, the selection's checkboxes and
// the row's actions, which read their record through the row's context and what the rows share through the rows'.

export const SELECT = 'select';
export const EXPAND = 'expand';
export const ACTIONS = 'actions';
// In pixels, where a pinned column after it starts.
export const SELECT_WIDTH = 40;

export const TITLE_ALIGNMENTS: Record<'start' | 'center' | 'end', string> = {
    start: '-mx-1',
    center: 'mx-auto',
    end: 'ms-auto -me-1',
};

// What a row or a card shows of its record, as values that compare as JSON.
export type RowState = {
    key: string;
    record: ResourceRecord;
    // The record's, which its actions run under.
    url: string;
    target: RowTarget | null;
    actions: Record<string, RecordActionState>;
    // The endpoint of the row's action that runs.
    running: string | null;
    canSelect: boolean;
    canUpdate: boolean;
    // Whether a click does more than follow the row's link.
    clicks: boolean;
    expanded: boolean;
};

export type ColumnAction = { label: string; run: (trigger: HTMLElement) => void };

// What each row shows of its record, and what every row shares. The list's grid provides them.
export const ROW: InjectionKey<RowState> = Symbol('halogen-row');
export const ROWS: InjectionKey<RowsContextValue> = Symbol('halogen-rows');

export function useRow(): RowState {
    return provided(ROW, 'a row');
}

export function useRows(): RowsContextValue {
    return provided(ROWS, 'the rows of a list');
}

function provided<T>(key: InjectionKey<T>, what: string): T {
    const value = inject(key, undefined);
    if (!value) throw new Error(`A list's cell draws only inside ${what}.`);
    return value;
}

// What a row's context draws: nodes, or nothing where there is none to draw.
export type Drawn = VNode | VNode[] | null;

// What every row shares, which stays as it is while a visit changes the records alone.
export type RowsContextValue = {
    // For what shows it to follow.
    selection: Selection;
    // With `range`, the rows from the one clicked last to `key`, as a shift-click selects them.
    selectRow: (key: string, selected: boolean, range: boolean) => void;
    choosesOne: boolean;
    // Best first (see `rowLinkColumns`).
    linkColumns: string[];
    title: string | undefined;
    // In a modal that chooses a record, a link would leave the form that the modal fills.
    withoutLinks: boolean;
    // `inline` on a card's first line, which its triggers keep to.
    actions: (row: RowState, inline?: boolean) => Drawn;
    // The menus that the rows' actions open, and what each shows on a row.
    menus: ActionGroup[];
    menuItems: (row: RowState, group: ActionGroup, trigger: MenuTarget['trigger']) => Drawn;
    panelPath: string;
    // A card's links take the focus themselves, since a card has no row to take it.
    focusableLinks: boolean;
    newTab: boolean;
    // `null` where the user may not change the record.
    edit: (row: RowState, column: Column) => CellEdit | null;
    columnAction: (row: RowState, name: string, selected?: SelectedRecords) => ColumnAction | null;
    readsSelection: (action: string) => boolean;
    expands: boolean;
    expandToggle: (row: RowState, inline?: boolean) => Drawn;
    expansion: (row: RowState) => Drawn;
    tint: (record: ResourceRecord, index: number) => string | undefined;
    // As the table's `recordClick` says: it follows the row's link by default.
    click: (event: MouseEvent, row: RowState) => void;
};

// The horizontal padding of a cell, which a column's fixed width includes.
export const CELL_PADDING = 24;

function isLinkable(column: Column) {
    return (
        !('copyable' in column && column.copyable === true) &&
        !('tooltip' in column && column.tooltip) &&
        !('html' in column && column.html === true) &&
        !('action' in column && column.action) &&
        !withoutClick(column) &&
        !isEditableColumn(column)
    );
}

// A cell with a link can't hold another, nor rendered HTML, whose own links a link can't hold.
export function isLinkableColumn(column: Column): boolean {
    return isLinkable(column);
}

export function withoutClick(column: Column) {
    return 'withoutClick' in column && column.withoutClick === true;
}

// Best first, so that a screen reader names each row's one link after its record.
export function rowLinkColumns(columns: Column[], titleAttribute: string | null | undefined) {
    const linkable = columns.filter(isLinkable);
    const everywhere = linkable.filter((column) => !column.visibleFrom);
    const rank = (column: Column) => (column.name === titleAttribute ? 0 : column.component === 'TextColumn' ? 1 : 2);
    return [
        ...[...everywhere].sort((a, b) => rank(a) - rank(b)),
        ...linkable.filter((column) => column.visibleFrom),
    ].map((column) => column.name);
}

// A cell's own URL takes the place of the row's link in it, so the row's link moves to the next column, where a click
// elsewhere in the row still finds it.
export function recordLinkColumn(candidates: string[], record: ResourceRecord) {
    return candidates.find((name) => !cellState(record, name)?.url);
}

const CONTROLS = 'a[href], button, input, select, textarea, label, [role=button], [role=checkbox], [tabindex]';

// The whole row is a pointer's target while assistive technology lists one link (Inclusive Components' redundant
// click): the press prefetches, and the release follows an Inertia link, as Inertia's `prefetch="click"` does.
export function forwardToRowLink(event: MouseEvent) {
    if (!isRowClick(event)) return;
    (event.currentTarget as HTMLElement | null)
        ?.querySelector('a[data-row-link]')
        ?.dispatchEvent(new MouseEvent(event.type, event));
}

export function isRowClick(event: MouseEvent) {
    const row = event.currentTarget as HTMLElement | null;
    const target = event.target as Element | null;
    const cell = target?.closest('[data-column]');
    const control = target?.closest(CONTROLS);
    if (!row || !cell || !row.contains(cell) || (control && cell.contains(control))) return false;
    if (target?.closest('[data-without-click]')) return false;
    return event.type === 'mousedown' || document.getSelection()?.isCollapsed !== false;
}

const RECORD_COLOR = '$color';

export function recordColor(record: ResourceRecord): Color | undefined {
    const color = record[RECORD_COLOR];
    return isColor(color) ? color : undefined;
}
