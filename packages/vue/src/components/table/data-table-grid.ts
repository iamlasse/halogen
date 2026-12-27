import type { Alignment, Column, ContainerSize, ResourceRecord, TableLayout, VerticalAlignment } from '@halogenhq/core';
import type { Cell, Column as TanStackColumn, Header } from '@tanstack/vue-table';
import type { CSSProperties } from 'vue';
import { ACTIONS, EXPAND, SELECT } from '@/components/table/data-table-cells';
import type { ListFeatures } from '@/lib/table-features';
import { cn } from '@/lib/cn';

export const SKELETON_ROWS = 5;

// A checkbox is smaller than WCAG's 24px target, so its cell keeps that much space clear around it.
// A selected row's mark: a bar in the primary at its start, as the current navigation item has.
export const SELECT_CELL =
    'w-10 min-w-10 group-data-[state=selected]/row:inset-shadow-mark rtl:group-data-[state=selected]/row:inset-shadow-mark-rtl';

const ALIGNMENTS: Record<Alignment, string> = {
    start: 'text-start',
    center: 'text-center',
    end: 'text-end',
};

const VERTICAL_ALIGNMENTS: Record<VerticalAlignment, string> = {
    start: 'align-top',
    center: 'align-middle',
    end: 'align-bottom',
};

const COLUMN_BORDERS = '[&_td:not(:last-child)]:border-e [&_th:not(:last-child)]:border-e';

// Above the rows' pinned cells (z-1), and its own pinned cells above the cells that scroll under them.
const HEADER =
    'relative z-2 [&_th]:translate-y-(--table-head-offset) [&_th]:bg-card [&_th:not([data-pinned])]:relative [&_th:not([data-pinned])]:z-3';

const VISIBLE_FROM: Record<ContainerSize, string> = {
    xs: 'hidden @xs:table-cell',
    sm: 'hidden @sm:table-cell',
    md: 'hidden @md:table-cell',
    lg: 'hidden @lg:table-cell',
    xl: 'hidden @xl:table-cell',
    '2xl': 'hidden @2xl:table-cell',
    '3xl': 'hidden @3xl:table-cell',
    '4xl': 'hidden @4xl:table-cell',
    '5xl': 'hidden @5xl:table-cell',
    '6xl': 'hidden @6xl:table-cell',
    '7xl': 'hidden @7xl:table-cell',
};

export type TableColumn = TanStackColumn<ListFeatures, ResourceRecord, unknown>;
export type ColumnHeader = Header<ListFeatures, ResourceRecord, unknown>;
export type TableCell_ = Cell<ListFeatures, ResourceRecord, unknown>;
export type TableCells = TableCell_[];

// What a row's cells read of the table's columns, whose own methods read their place, pin and width. One object
// while the columns stay as they are.
export type CellLayout = {
    schemaColumns: Map<string, Column>;
    // In the order they show.
    columns: TableColumn[];
    columnPinning: { start: string[]; end: string[] };
    columnSizing: TableLayout['columnSizing'];
    startEdge: string | undefined;
    endEdge: string | undefined;
};

// Past the pinned columns before it, by TanStack's sizes of them until `usePinnedOffsets` finds another width. The
// selection's is exact, so a list that pins its title after it alone lays out once.
function pinnedInset(column: TableColumn): CSSProperties {
    const side = column.getIsPinned();
    if (!side) return {};
    const size = side === 'start' ? column.getStart('start') : column.getAfter('end');
    const offset = `var(--pin-${side}-${column.getPinnedIndex()}, ${size}px)`;
    return side === 'start' ? { insetInlineStart: offset } : { insetInlineEnd: offset };
}

// The card's, or its row's own while the row is hovered, expanded, selected or loading, so the whole row shows one state.
const PINNED_CELL =
    'bg-card group-hover/row:bg-inherit group-has-aria-expanded/row:bg-inherit group-data-[state=selected]/row:bg-inherit group-has-[[data-loading]]/row:bg-inherit';

const PIN_EDGE = {
    start: 'after:pointer-events-none after:absolute after:inset-y-0 after:start-full after:w-3 after:border-s after:border-border after:bg-linear-to-r after:from-overlay/10 after:opacity-0 after:transition-opacity after:duration-(--duration-fast) rtl:after:bg-linear-to-l group-data-[scrolled-start]/table:after:opacity-100',
    end: 'after:pointer-events-none after:absolute after:inset-y-0 after:end-full after:w-3 after:border-e after:border-border after:bg-linear-to-l after:from-overlay/10 after:opacity-0 after:transition-opacity after:duration-(--duration-fast) rtl:after:bg-linear-to-r group-data-[scrolled-end]/table:after:opacity-100',
};

export function cellStyles({ schemaColumns, columnSizing, startEdge, endEdge }: CellLayout) {
    // The width the viewer gave a column, or kept as they pinned it, holds whatever its content.
    const fixedWidth = (column: TableColumn) => (columnSizing[column.id] !== undefined ? column.getSize() : undefined);
    const edgeOf = (column: TableColumn) =>
        column.id === startEdge ? 'start' : column.id === endEdge ? 'end' : undefined;
    return {
        fixedWidth,
        cellStyle: (column: TableColumn): CSSProperties => {
            const width = fixedWidth(column);
            const own = schemaColumns.get(column.id)?.width;
            return {
                ...(width === undefined ? (own ? { width: own } : {}) : { width, minWidth: width }),
                ...pinnedInset(column),
            };
        },
        pinnedProps: (column: TableColumn): Record<string, unknown> => {
            const side = column.getIsPinned();
            if (!side) return {};
            return {
                'data-pinned': side,
                'data-pin-index': column.getPinnedIndex(),
                'data-pin-edge': edgeOf(column),
            };
        },
        // A pinned column's cells cover the cells that scroll under them, and its edge draws a hairline and a shadow
        // while some do: a shadow alone barely shows on a dark card.
        pinnedClassName: (column: TableColumn, layer: string, surface: string) => {
            const side = column.getIsPinned();
            if (!side) return undefined;
            const edge = edgeOf(column);
            return cn('sticky', layer, surface, edge && PIN_EDGE[edge]);
        },
        cellClassName: (column: TableColumn) =>
            column.id === ACTIONS
                ? 'w-px text-end whitespace-nowrap'
                : column.id === SELECT
                  ? SELECT_CELL
                  : column.id === EXPAND
                    ? 'w-10 pe-0'
                    : cn(
                          columnClassName(schemaColumns.get(column.id)),
                          verticalAlignment(schemaColumns.get(column.id)),
                      ),
    };
}

export function columnClassName(column: Column | undefined) {
    if (!column) return undefined;
    return cn(
        column.alignment && ALIGNMENTS[column.alignment],
        column.visibleFrom && VISIBLE_FROM[column.visibleFrom],
        column.grow && 'w-full',
    );
}

function verticalAlignment(column: Column | undefined) {
    return column?.verticalAlignment ? VERTICAL_ALIGNMENTS[column.verticalAlignment] : undefined;
}

export function ariaSort(direction: false | 'asc' | 'desc') {
    if (direction === 'asc') return 'ascending';
    if (direction === 'desc') return 'descending';
    return 'none';
}

// Opaque, over the registry row's translucent hover, so that the pinned cells can take it. A selected row keeps the
// registry's grey.
const ROW_STATES = 'hover:bg-(--row-hover) has-aria-expanded:bg-inset has-[[data-loading]]:bg-inset';

export const GRID = { ALIGNMENTS, COLUMN_BORDERS, HEADER, PINNED_CELL, ROW_STATES };
