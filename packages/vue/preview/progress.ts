// The parity board's data, maintained by hand as the lane lands — the collection contract updates it every landing —
// with the file-coverage counts beside it generated (`counts.mjs` → `coverage.gen.ts`).

export type Status = 'collected' | 'walked' | 'skeleton' | 'queued';

export type Area = {
    name: string;
    status: Status;
    note: string;
};

export type Batch = {
    name: string;
    areas: Area[];
};

export const BATCHES: Batch[] = [
    {
        name: 'P1 · Table depth (the demo bar)',
        areas: [
            { name: 'Views menu + saved views', status: 'collected', note: 'save, rename, copy, apply, delete' },
            { name: 'List search', status: 'collected', note: 'with ⌘K shortcut' },
            { name: 'Filters button + panel', status: 'collected', note: 'the wire-shaped filter form' },
            { name: 'Display control', status: 'collected', note: 'density, groups, columns, layout' },
            { name: 'Badge tones + row kebab', status: 'collected', note: 'per-value tones; actions fold into More' },
            { name: 'Text item (column cell)', status: 'collected', note: 'tones, labels, numbers, dates, cuts' },
            { name: 'Progress-bar columns', status: 'queued', note: 'the demo bar’s meter' },
            { name: 'Pagination chrome', status: 'queued', note: 'page controls under the table' },
            { name: 'Column narrowing/toggle + results count', status: 'queued', note: 'the bar’s remainder' },
        ],
    },
    {
        name: 'P2 · Record surface',
        areas: [
            {
                name: 'Entry foundation (text path + field-value)',
                status: 'collected',
                note: 'isBlank + chosenOptions graduated core-ward',
            },
            {
                name: 'Entry kinds (icon/image/color/key-value/code/repeatable)',
                status: 'collected',
                note: 'code is a plain-text skeleton until CodeMirror joins the vue package',
            },
            {
                name: 'Infolist renderer + layouts (section/fieldset/flex/tabs)',
                status: 'collected',
                note: 'the lazy section draws loaded; suffix/record actions wait for the record view',
            },
            {
                name: 'Record view + peek',
                status: 'walked',
                note: 'the view modal reads the record-view endpoint; suffix + section header actions run on the record',
            },
            {
                name: 'Record navigation',
                status: 'walked',
                note: 'prev/next in the list’s query, j/k, prefetch; collected with 8',
            },
            {
                name: 'Banner, sub-navigation, leave-prompt',
                status: 'walked',
                note: 'record-changed banner + Banner pattern, sub-navigation row/column, the leaving dialog',
            },
            {
                name: 'Failure surfaces',
                status: 'walked',
                note: 'suspense + part boundary + page-failed empty state; submit pending walked with 9',
            },
        ],
    },
    {
        name: 'P3 · Activity + auth',
        areas: [
            {
                name: 'Activity timeline (the record’s)',
                status: 'collected',
                note: 'the log’s index page is the table slice’s — its rows expand into these changes',
            },
            {
                name: 'Auth frame + non-form pages',
                status: 'walked',
                note: 'auth card, brand, auth links, email verification, account deletion',
            },
            {
                name: 'Form auth pages (login, register, resets, confirm, multi-factor)',
                status: 'queued',
                note: 'awaits the form slice: field controls + FormRenderer + store wiring',
            },
        ],
    },
    {
        name: 'P4 · Global search + notifications',
        areas: [
            { name: 'Global search results + ⌘K', status: 'queued', note: 'with useAsyncOptions' },
            {
                name: 'Database notifications + network status + action progress',
                status: 'queued',
                note: 'the live chrome',
            },
        ],
    },
    {
        name: 'P5 · Imports/exports + files',
        areas: [
            { name: 'Import + export dialogs', status: 'queued', note: 'the batch flows' },
            {
                name: 'Files + FileUpload field',
                status: 'queued',
                note: 'the uploads endpoint; the audit’s heavy defer',
            },
        ],
    },
    {
        name: 'P6 · Relation managers',
        areas: [
            { name: 'Relation managers on View/Edit', status: 'queued', note: 'manager-prop; the demo’s Issues/Meta' },
        ],
    },
    {
        name: 'P7 · Charts + screens',
        areas: [
            { name: 'Chart widgets (8 wire shapes + wrapper)', status: 'queued', note: 'the demo’s dashboards' },
            { name: 'Screens (Index, Show) + patterns', status: 'queued', note: '' },
        ],
    },
    {
        name: 'P8 · Realtime + assistant',
        areas: [
            { name: 'Presence avatars + live records', status: 'queued', note: 'the broadcast wire' },
            {
                name: 'Assistant + ai-access + discussions',
                status: 'queued',
                note: 'or wholesale adoption when upstream’s renderer lands',
            },
        ],
    },
    {
        name: 'Machinery throughout',
        areas: [
            {
                name: 'Undo toasts, action-modal partial reload, impersonation banner, environment indicator, narrowing',
                status: 'queued',
                note: 'lands with the batches that need them',
            },
        ],
    },
];

// The short of the lane's rules, so the board reads alone.
export const NOTES: string[] = [
    'Core-first: framework-free logic graduates core-ward (isBlank, chosenOptions, colorsOf, forValue so far).',
    'The lib ports mechanically; the tsx layer is authored Vue — Vue idioms win over react-JSX patterns.',
    'Every slice: gate (vue tsc + lint, core tests on node 26), headed walk at wide + narrow, staged commits, push.',
];
