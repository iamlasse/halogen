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
            {
                name: 'Filters button + panel',
                status: 'collected',
                note: 'the wire-shaped filter form; the tip and reason share one tooltip and popover with the rows (42ab7b26cd’s gate: 176/6/0 frozen, tables 92/0 — the sweep is clean)',
            },
            { name: 'Display control', status: 'collected', note: 'density, groups, columns, layout' },
            { name: 'Badge tones + row kebab', status: 'collected', note: 'per-value tones; actions fold into More' },
            {
                name: 'Text item (column cell)',
                status: 'collected',
                note: 'tones, labels, numbers, dates, cuts; a narrow list draws its records as CARDS, as react’s (274dd51d8e: walked at 390, screenshots pixel-identical; sweeps 176/6/0 + 92/0/0)',
            },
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
                status: 'walked',
                note: 'login, register, the two resets, confirm-password and the multi-factor challenge and set-up pages, each walked wide and narrow; their rows are under the form slice',
            },
        ],
    },
    {
        name: 'P3F · The form slice (controls first)',
        areas: [
            {
                name: 'Form-actions spine (store context, trigger, places)',
                status: 'collected',
                note: 'hint/affix/row places, lazy trigger, confirmation dialog',
            },
            {
                name: 'Field heading + helper text + presence',
                status: 'collected',
                note: 'label, mark, hint, slots, live indicators, character count',
            },
            {
                name: 'Text input (number/password/money/affix/datalist)',
                status: 'collected',
                note: 'typing, arrow stepping, reveal, copy, datalist on the fixture form',
            },
            {
                name: 'Textarea',
                status: 'collected',
                note: 'autosize, helper text, store round-trip on the fixture form',
            },
            {
                name: 'Select family',
                status: 'collected',
                note: 'local paths: plain single/multiple (groups, disabled options, clear), searchable single/multiple (chips, filter, maxItems), boolean, reorder. The relationship select’s server search landed with the parity sweep; tree and table selects await theirs',
            },
            {
                name: 'Checkbox, radio, toggle, one-time-code',
                status: 'collected',
                note: 'the box beside its content, the radio group with its legend and grid, the switch with its look, the six-slot code that takes a paste whole',
            },
            {
                name: 'Checkbox list, toggle buttons',
                status: 'walked',
                note: 'search, bulk toggle, pressed one or many; rode the later combined tips without a collection of its own',
            },
            {
                name: 'Date, time, date range, sliders',
                status: 'collected',
                note: 'designed and native pickers, the stepped times, the range over two ends, the single and range sliders',
            },
            {
                name: 'Tags, key-value, color picker',
                status: 'collected',
                note: 'split on the separator, the rows of pairs, the picker popup and its swatches',
            },
            {
                name: 'Form field dispatcher (the context, the control per field)',
                status: 'collected',
                note: 'each landed control over its own store field; a View page shows the value as an entry would',
            },
            {
                name: 'FormRenderer (items, placement, layouts)',
                status: 'walked',
                note: 'the whole control set drawn by the renderer in sections, a fieldset and a flex row; every control binds through the wrappers. Tabs, wizard, fused groups, related records, the table of contents and the locale switcher wait for their slices',
            },
            {
                name: 'Sortable list (handles, drag, move buttons)',
                status: 'walked',
                note: 'the tags reorder by a pointer drag and by their buttons; the repeater and item list take the same parts',
            },
            {
                name: 'Frozen-scene frame + the parity sweep',
                status: 'walked',
                note: 'the harness draws the conformance corpus’s frozen scenes (?scene=<region>). The manual sweep (182 scenes: 176 identical, 6 explained) is now a repeatable script — node preview/parity-sweep.mjs, exit non-zero on any unexplained diff — run against a pinned tree, never the live shared checkout. Its first run at 521d1826a3: 167 identical, 6 explained, and one standing defect class: the trigger chevron’s text-muted-foreground drops in vue (@lucide/vue 1.89 deletes a bound class)',
            },
            { name: 'Repeater, item-list, builder', status: 'queued', note: '' },
            { name: 'File family, editors', status: 'queued', note: 'the audit’s heavy defer' },
            { name: 'Resource form + create/edit pages', status: 'queued', note: 'after the renderer' },
            {
                name: 'Login page (the proving ground)',
                status: 'collected',
                note: 'takes the plain form the server drew: its typed values, its ticked box and its focus, then removes it; walked wide and narrow. The post itself is the one thing the harness cannot serve',
            },
            {
                name: 'Register, request reset, reset password',
                status: 'collected',
                note: 'three small forms on the auth card, each over its own store; the reset wraps the emailed link’s token and address beside the new password, and an expired link offers a new one',
            },
            {
                name: 'Confirm password page',
                status: 'walked',
                note: 'by password, by a factor’s code in six slots, by a recovery code, by a passkey, or by logging in again; the other factors link to the same page. Walked wide and narrow, the passkey’s refusal toast included',
            },
            {
                name: 'Multi-factor challenge and setup pages',
                status: 'walked',
                note: 'the profile’s factors (authenticator app, email codes, passkeys, a host’s own provider), the page that requires one, and the login’s second step by code, by recovery code or by passkey. Walked wide and narrow: every confirm, the set-up QR with its key and code, a refused passkey ceremony, the recovery codes. The walk found two defects, each fixed where it lived: a dialog that mounts already open was a wide window’s dialog on a phone — the recovery codes are exactly that dialog; and each confirmation stayed open after its action, which on the real panel would leave “Turn off the authenticator app?” up over a factor already off',
            },
        ],
    },
    {
        name: 'P1T · The table slice (the list itself)',
        areas: [
            {
                name: 'Table engine (@tanstack/vue-table 9.3.1)',
                status: 'walked',
                note: 'the same engine react’s list runs on, pinned to its version; the lead’s ruling. The list’s table runs on it',
            },
            {
                name: 'R1 · Table core that draws a plain list',
                status: 'skeleton',
                note: 'in port, one file per commit. Landed and walked, each equal to the fork’s react by measurement: every column’s cell, a group of actions, a table row’s actions, the grid, the header actions, the empty state, the toolbar in react’s current shape (View, the column manager, saved views, the selection bar), the pager, the tabs and the list’s region — including the 16px gap the owner found missing under the table. Three fixes to shared pieces came out of the walks: a boundary’s fallback never drew, the toolbar’s More button, and six stylesheet rules react’s has none of. The topbar’s avatar now opens the user’s menu. Still to port to close R1: the table’s root, then the frame draws the 235 table scenes. Narrow is cards on react’s side — the grid has no narrow reference until cards land',
            },
            {
                name: 'R2 · Column cells by scene count',
                status: 'queued',
                note: 'text (50 scenes), icon (32), then image, color, relationship; behaviour from the walked bridge table',
            },
            {
                name: 'R3 · Table features',
                status: 'queued',
                note: 'cards layout, grouping, summaries, sorting, reorder, editable cells, filters, search, query builder, saved views',
            },
            { name: 'R4 · Frame kinds: widgets, actions', status: 'queued', note: '56 and 30 scenes' },
        ],
    },
    {
        name: 'P4 · Global search + notifications',
        areas: [
            {
                name: 'Global search results + ⌘K',
                status: 'walked',
                note: 'the palette over the landed lib: search finds records and their actions, the navigation, the recent list, create and the page’s key-bound actions; the assistant’s row waits for P8',
            },
            {
                name: 'Database notifications (drawer + bell)',
                status: 'walked',
                note: 'the lazy drawer, polling bell with its 99+ badge, mark/clear header; the list’s partial reload passes no wire on the harness — it walks against a real panel',
            },
            {
                name: 'Network status + action progress',
                status: 'walked',
                note: 'the offline banner and the visit-failure toasts; the queued runs under their own banner, polled, with cancel and retry',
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
