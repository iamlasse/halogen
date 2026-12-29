# halogen-vue fork lane — crew hand-off (2026-12-24)

The successor continues this branch (crew/vue-primitives, fork iamlasse/halogen).
The parity mandate + batches live in the tsumiki repo:
/Users/lasselarsen/Projects/tsumiki/tsumiki-packages-rust-port
docs/plans/2026-12-23-halogen-vue-parity-inventory.md (P1-P8) and
docs/plans/2026-12-23-halogen-vue-polish-handoff.md (runbook traps — still mostly
valid; the spike-specific ones apply only when the spike's bundle pivots here).

## @Coder8's sign-off (2026-12-26) — what landed, and the successor's first three steps

LANDED AND COLLECTED this rotation: the parity sweep as a tool
(`preview/parity-sweep.mjs`, 4b8c3dafd8 — derived skip classifier, five
measured edition normalisations, KNOWN map, exit non-zero on DIFF; run
it from a PINNED worktree with a warm-up pass — the runbook is in its
header), the chevron fix (9ad01862a2, sweep 176 SAME / 6 KNOWN / 0
DIFF), the drift measurement (be984e102b driver flags + DRIFT.md at the
fork root, ba4c01c6eb — react-vs-react over upstream's 827 scenes: 147
same / 144 render-drift / 525 structure-drift / 11 fork-cannot-draw),
and P4 in full (a0b79456f6 … 19c9317882: palette + global-search
results, the bell and its lazy drawer, network status, action progress;
collected, gate green, walked wide and narrow on :8140).

THE SUCCESSOR OPENS WITH THREE STEPS, IN ORDER:

1. **The class-3 re-measure (before any sync commit touches it).**
   DRIFT.md's biggest *fixable-sounding* class — the `@md:col-(--grid-column-md)`
   placement var, 74 scenes — is suspect: core's gridItem,
   responsiveStyle and itemClasses are byte-identical fork↔upstream,
   and upstream's live DOM shows the mechanism (a full-span fallback
   resolves `1 / -1` at default and `span 1 / span 1` at md, so
   responsiveStyle emits both classes). The fork side of that capture
   came from a possibly-stale react frame (the poisoned-module-graph
   class — HANDOFF lesson 15's cousin). Re-measure `forms/sections/1`
   on a FRESH fork-react dev server (`npx vite --config
   vite.preview.config.ts --port <free>` from packages/react) and
   compare the item's classes. If the md class appears, class 3 was a
   measurement artifact — shrink DRIFT.md and say so in a commit. If
   it truly misses, hunt in how the fork's grid receives the scene's
   columns at render time, react first, vue after.

2. **The class-2 sync (cuts regardless).** `bg-muted` → `bg-accent` on
   hover and `aria-expanded:bg-muted` → `:bg-accent`, 145 scenes — a
   mechanical class-string sync across the fork's trigger/menu
   wrappers, REACT AND VUE TOGETHER (the sweep against the fork's own
   react is the gate: vue must keep matching fork react, 176/6/0),
   one commit for the class.

3. **Then P5** (imports/exports + files), per the lead's queue.

Ledger notes for whoever holds the next session: `lazyExport` must
resolve to the component itself — a `{ default: comp }` wrapper is a
component with no render on Vue 3.5 (the lazy drawer drew nothing until
this was fixed); walk selectors query `data-slot=command-item`, never
cmdk's attribute; the drawer's list pages by an Inertia partial reload
that never reaches a wire on the harness — it walks against a real
panel only (the before-handler comment in `preview/main.ts`). The
`@lucide/vue` 1.89 `delete props.class` finding stays in the ledger as
library behavior, not a defect.

## The table slice — R1 to R4 (@Coder7, opened 2026-12-25 — supersedes the lines below)

The lead's next task after the multi-factor walk: extend the FRAME's
scene kinds so the sweep proves more, tables first. The finding that
reshaped it, raised before any porting: **the vue package has no
DataTable.** P1 delivered the table's TOOLBAR (six pieces under
`components/tables`: search, views menu, display popover, column
manager — 915 lines); `data-table-display.vue` is the display POPOVER,
and the harness's table is a hand-assembled fixture. The frame's list
handling is three lines on top of `<DataTable>`. So drawing tables IS
the table slice.

Sizes, react side: `components/table` 31 files, 5,461 non-test lines
(grid 644, data-table 558, cells 414, toolbar 317, bulk bar 299, rows
context 282, pagination 262, list table 234); `components/columns` 13
files, ~1,190 (text-column 354, select-column 269), of which vue has
text-item, icon-value, image and color only. Also missing on the way:
`actions/action-group-menu` (256) and the row half of `record-actions`
(`rowSlots`, `isShown`, `RowActions`, `RowMenuItems`), `lib/lazy`,
`lib/page-chunks`, `lib/table-features`. Present: every hook the table
root imports (`use-kept`, `use-list-session`, `use-selection`,
`use-snapshot`, `use-filter-labels`, `use-row-navigation`).

**The engine (the lead's ruling):** react's list is a TanStack Table.
`@tanstack/vue-table` 9.3.1 is in `packages/vue`, pinned exactly
(`403d01c784`); it resolves the same `table-core` 9.3.1 that
react-table does. Its API mirrors react's — `useTable({ features,
columns, data, state, onSortingChange … })`, `FlexRender`, and every
table-core export re-exported.

**Watch-item (the lead's):** the vue adapter syncs through Vue
watchers. Its `state` must be reactive, and the table's API is read
inside computeds or render, never cached in setup. Check pinning and
order against the walked bridge table EARLY, not at R1's end.

THE LADDER (approved as proposed; one file per commit, gate + walk
each; rotate at the wall — the ladder carries here):
- **R1 — the core that draws a plain list.** Bottom-up so each commit
  typechecks alone: `lib/table-features.ts`; `columns/column-cell` +
  `columns/text-column`; `actions/action-group-menu` and the row half
  of `record-actions`; `table/data-table-cells`; `use-table-layout`;
  `use-row-target`; `use-row-expansion`; `use-rows-context`;
  `use-list-table`; `data-table-row`, `-empty`, `-scroll`,
  `-header-tooltip`; `list-toolbar` (the P1 toolbar REUNITES here —
  not a rewrite); `data-table-grid`; `data-table-view`;
  `data-table-pagination`; `data-table-tabs`; `list-frame`;
  `data-table`; then `preview/frame.vue` draws `list`.
- **R2 — column cells by scene count:** text-column (50 scenes),
  column-cell, icon-column (32), then image, color, relationship.
- **R3 — features:** layout/cards (18 scenes), grouping (12),
  summaries (2), sorting-and-pagination (3), reordering (1), editable
  cells (19), filters (26), search (10), query-builder (6), saved
  views (5), then sparkline, calendar, board.
- **R4 — frame kinds:** widgets (react 6 files, vue none; 56 scenes),
  then actions (action-modal, header-actions, page-header-actions,
  confirmation-modal, form-modal missing; 30 scenes).

**Progress metric (the lead's):** the 235 table scenes by subregion.
@Coder8's sweep script measures per region on its own.

**WHERE R1 STANDS (2026-12-27, tip after the docs below):** THE GRID IS
ON THE BRANCH AND WALKED (`2d2a6c8904`), and the walk-debt is cleared:
the four commits that waited for it — the table's cells, its layout and
where a row leads, what it expands to, what its rows share, the body and
rows, the heading's tooltip, the endless scroll — all draw under a list
now. With the grid came `use-list-table` (the table over TanStack), the
group row, the summary rows and footer, the reorder toggle and rows, and
the walk fixture (`preview/table-grid*.vue`). All rebased over P4's
seven commits; the gate at the integrated tip: types, check, build, core
(105 files, 1452 tests), and the sweep 176 SAME, 6 KNOWN, 0 DIFF.

**The walk** (`/admin?list=…`, the grid's section; by mouse, 1440 and
390): the sort cycles `none → ascending → descending → none` with its
arrow; a row's checkbox selects it (the page reads `mixed`), shift-click
takes the range (the page reads `true`), the page checkbox turns both
ways; a row's menu opens with Edit and Delete and closes; a group's
heading shows and an expansion toggle opens a row under the record and
closes it; a click on a row of a click-to-select list selects it.

**Measured against the fork's react, every number equal:** on the fork's
corpus (8135) — grouped scene: table 250, header 40, group row 29,
record row 41, select and actions columns 40 each, the menu's items
128×28; the other scenes within 1px. On upstream's corpus (vue on 8136
against the drift worktree's react on 8137) — summaries: table 228,
footer rows 53 with the label over the value; expand: 130 with 45px rows;
striped: the middle row tinted; column borders: the same `border-e`
class and a 1px rule; click-to-select: `10263:true`, then both.

**A defect the walk found in a shared piece, fixed at the root**
(`f2e13d3573`, `components/suspense.vue`): the boundary takes ONE root
from each of its slots, and the wrapper's fallback gave it two — the
consumer's fallback and the `Loading` marker. Vue drew a comment in their
place and warned; nothing showed while a lazy part loaded, the marker
never counted as loading, and a boundary whose fallback held a component
died when it resolved. The group headings never appeared until the two
were made one fragment. The sweep is what proves a change like this
safe.

**The lead's watch-item, answered:** the adapter's `table.atoms.<slice>`
are Vue-reactive, but only read inside a computed, a render or a
watcher. The grid reads them there (`columnPinning`, the header groups,
`getIsSorted` in the header's render), and a sort click reaches the DOM
without a cached read.

**What the walk could not show, said plainly:**
- At 390 the react list is CARDS (`data-table-cards`), not a table: the
  grid has no narrow reference. It stays a compact table there without
  overflow, and CARDS are what narrow parity needs next.
- An expansion's content: the harness holds no record page, so both
  frames say "This could not be loaded." in the 53px row.
- Reordering writes an order to a server; NOT YET WALKED.
- The empty state is the fixture's bare text (react's is 208px); it is
  `data-table-empty`'s to port.
- The react frame's header does not change `aria-sort` on the harness:
  its sort is a visit the harness refuses. Mine keeps the query by hand.

Evidence in the tsumiki repo root: `table-grid-{text-column-1,
column-basics-1,layout-3,grouping-1}-react-top-vue-bottom.png` and
`table-grid-grouping-1-narrow-react-left-vue-right.png`.

**Two folders, on purpose:** the new table files are in
`components/table/`, react's name, so every react import reads across;
P1's toolbar pieces stay in `components/tables/` (`list-search`,
`saved-views-menu`, `column-manager`, `data-table-display`,
`display-popover`, `saved-view-name-dialog`). `list-toolbar` will import
them from there.

**SUCCESSOR'S GATE, LANDED (2026-12-28, @Coder10 — tip `013ae011a4`,
pushed). Read before the sign-off below.**
- **The first act is DONE and the gate is green.** The pinned gate ran at
  `4939aaf63b` on `:8156` (pinned worktree `/tmp/halogen-c10-gate`,
  `vite.gate.config.ts` with its own cacheDir, node 26) against fork react —
  the old `:8135` frame died mid-session with its owner's processes, so the
  comparison frame now runs from the pinned worktree too (`:8157`). Frozen
  182: 176/6/0; tables 92: 89 SAME / 3 DIFF.
- **The 3 DIFFs are fixed and pushed** (`26d7cf17bf` the chip's remove is
  the registry's button; `622b8e5b1c` the tip's default trigger is a
  button; `013ae011a4` an icon alone sits in react's explicit focusable
  span). Gate at the new tip: frozen 176/6/0, tables 91 SAME / 1 DIFF —
  the one left is `tables/text-column/1`'s FIRST pair, react's shared-tips
  hidden span (`<span id hidden>` + text) against vue's per-instance tip:
  the DISCLOSED shared-tips trim, not a defect. Porting SharedTips would
  close it.
- **Disclosed in `26d7cf17bf`:** the vue-only `focusNeighbour` (move the
  focus to the next chip's remove when one goes) went with
  `data-filter-chip-remove` — react has neither, and removal now leaves
  the focus on the body, as react's does. Filed as an upstream-PR
  candidate for BOTH renderers.
- **Walked by hand:** chip removal by mouse on `tables/filter-basics/1`;
  the tip opens on hover of the new button trigger
  (`tables/text-column/1`); the icon span draws
  (`infolists/icon-entry/9`). Evidence: `table-filter-basics-vue-1.png`,
  `table-text-column-vue-1.png`, `infolist-icon-entry-vue-9.png`,
  `user-menu-items-{wide,narrow}-dark.png` (tsumiki repo root).
- **The user's menu was re-verified independently** (three frames, 1440
  and 390, dark and light): it draws every item, as the sign-off says.
- **Frames now:** 8130 = the live checkout, RESTARTED at `4939aaf63b`
  (mine to restart); 8156/8157 = @Coder10's pinned gate frames; 8133,
  8140–8143, 8150–8152 other lanes'. A sweep must not meet a restart:
  both frames stayed up through each run.

**SIGN-OFF (2026-12-28, @Coder7, rotated at the context wall — tip
`f29b1db5d9`, pushed). READ THIS FIRST; it supersedes the status blocks
below where they differ.**
- **The user's menu is DONE, not in flight.** `components/shell/nav-user.vue`
  draws every item; the owner's "three empty bands" was a ui-sdk render
  slot's dropped children (lesson 86), fixed in `1fe0f35cb1` and its
  follow-up. Walked at 1440 and 390.
- **The table's root is DRAWN and the frame draws `list`** (`table/
  data-table.vue`, `preview/frame-list.vue`): every measured property
  equal to the fork's react on five frozen list scenes in both frames.
- **The gate at `58932096c6`, on a pinned copy of the tip:** the 182
  frozen scenes 176 SAME / 6 KNOWN / 0 DIFF; the 92 table scenes 78
  SAME / 14 DIFF, the 14 all the View button.
- **`f29b1db5d9` is NOT YET SWEPT** — the last commit. It moves the
  list's buttons from the button pattern to the registry's button, as
  every react table piece does; types, lint and build are green and the
  View button measures equal to react's. THE SUCCESSOR'S FIRST ACT: the
  pinned gate below at `f29b1db5d9`, both sweeps. Expected: the tables at
  92 SAME, or whatever the filters trigger still differs by.
- **A correction to the triage below:** the View button's `bg-accent`
  was NOT the class-2 sync. React's registry button hovers with
  `bg-muted`; the `bg-accent` came from the vue BUTTON PATTERN's own
  ghost and outline recipes (the same early commit as the size rules),
  which thirteen of this slice's pieces drew through. The pattern stays
  for `filters-popup.vue`, `table-filters.vue` and the pieces outside
  this slice that need a pending button's place; whether those match
  react is NOT measured.
- **What remains, in order:** the pinned gate on `f29b1db5d9`; whatever
  the table sweep still shows (the filters trigger's chips and the
  filters popup are the likely next — `filters/filters-popup.vue` is a
  P1-era piece); then the list under "What remains after the root".
- **Frames:** 8130 = the live checkout, restarted at this tip (the
  owner's surface; @Coder7's successor restarts it after any landing
  that adds files); 8135 = the fork's react, the comparison — UP;
  8153 and 8154 are STOPPED; 8150, 8151 and 8141–8143 are other lanes'.
- **Seventeen files in this checkout are MODIFIED AND UNCOMMITTED by
  another session** (the date, time and colour pickers, select, text
  input, `ui/input.vue`, the entry, the copy button moved, core's
  English catalog, `scripts/poll-halogen.sh`). None are this lane's.
  Commit by explicit path; stage only your own hunk where a fix shares
  a file with them (lesson 92).

**WHERE R1 STANDS (2026-12-27, later — supersedes the block above):**
every rung of the list but its root is on the branch and walked. Since
the grid: the header actions (`actions/header-actions.ts`,
`header-action-bar.vue`, `header-actions.vue`,
`resource-header-actions.vue`, `page-header-actions.vue`); the empty
state (`table/data-table-empty.vue`, with `create-link.vue`); the
toolbar in react's current shape (`table/column-manager.vue` +
`column-manager-draft.vue`, `saved-views-menu.ts`/`.vue`,
`saved-view-name-dialog.vue`, `data-table-view.vue`, `view-popover.vue`,
`patterns/selection-bar.vue`, `data-table-polling.vue`,
`data-table-live.vue`, `data-table-bulk-bar.vue`, `list-toolbar.vue`);
the pager (`data-table-pagination.vue`); the tabs
(`data-table-tabs.vue`); and the list's region (`list-frame.vue`). The
walk fixture (`preview/table-grid*.vue`) composes them over each list.

**The P1 finding (the lead's ledger):** P1's toolbar pieces under
`components/tables/` are NOT react's files by other names — a smaller
design from before the sweep measured anything. Ruled: react's current
shape is the parity target (ported, above); the P1 files stay untouched
until the list draws and the scene fixture re-points, then RETIRE them
with a supersession note.

**Numbers against the fork's react, equal:** toolbar row 32 with the
search 384x32 and View 77.05x32 (react's classes and icon); View popover
320 wide, two 288x32 selects, reading the scene's group as react's does;
selection bar at the same 32 px — "3 selected", Delete selected 117x28
at 12.8 px, More and Clear 28x28; narrow View the same bottom sheet;
pager band 28 (20 without the per-page select), same summary, 72x28
select; tabs row 393x36 with every tab's state, size, font, colour and
badge colour identical; the gap under the table card 16 px and over it
16, as react's (the owner found it missing: ListFrame owns it).

**The user's menu (the owner's shell slice):** `components/shell/nav-user.vue`
+ `lib/use-shell-sidebar.ts`, over the harness's topbar avatar. Opens on
click, Enter, ArrowDown; closes on outside click, Escape and Tab, with
the focus back on the avatar; arrows and End walk the items; the
appearance choice turns the document and writes its cookies; 224 wide,
right-aligned to the avatar at 1440 and at 390; a guest sees a "Log in"
link. NOT YET DRAWN: an item's action opens no modal (the runner has
none); no scene has a second locale.

**Three fixes to shared pieces, each found by a walk:**
- `components/suspense.vue` — a boundary takes ONE root per slot
  (lesson 79).
- `patterns/toolbar.vue` — both More buttons outlined on the card, as
  react moved them (fc48819525, dda0d04892).
- `src/css/app.css` — six rules react's stylesheet has none of, from the
  harness's first commit, removed by ruling: the 14 px override of a
  small control's 12.8 px, semibold 24 px dialog titles, an overlay at
  0.44 for react's 0.10, a link's focus ring, a transparented focus
  outline, a dark hover accent. What stays beyond react's there: the
  hover fill's `--muted: var(--accent)` (the contract sync's lane) and
  `[data-slot='combobox-empty'][data-empty] { display: flex }` — NOT
  compared; likely the vue ui-sdk edition needs it; compare before
  touching.

**Frames:** 8130 = the live checkout, @Coder7's to restart after any
landing that adds files (the Tailwind scan is start-time); 8153 =
@Coder7's walk frame (`npx vite --config vite.preview.config.ts --port
8153 --strictPort --bypass-lock` from `packages/vue`; 8150 was taken by
another lane's static preview on 2026-12-27 at 19:33 — check who holds a
port before starting on it); 8135 = the fork's react, the comparison;
8140 = @Coder9's; 8141–8143, 8151 another rig's.

**THE ROOT IS DRAWN (2026-12-27, night):** `table/data-table.vue` — the
list's root — and `filters/filter-indicators.vue`. It composes every rung
over the list's own session (`lib/use-list-session`), provides the rows
context and the records around the grid, and gives the tab counts and the
summaries to the pieces that draw them. `preview/frame.vue` draws `list`
through `preview/frame-list.vue`. **Every measured property is equal to
the fork's react on five frozen list scenes in both frames** — grouping/1,
text-column/1, tabs/1, empty-state/1, layout/3: the list's size, the
tabs row, the toolbar and what it holds, the gaps above and below the
table, the table and its header, every column's width, every row's
height, the group rows, the density, the select and actions columns, the
pager's size and text, the empty state's size.

**The session, walked through the root:** a header click asks the server
for `sort=placed_at…` and the header reads `ascending`; a tab asks for
`tab=pending`; a search asks for `search=rust` once the typing settles;
a group chosen in View asks for `group=status`; 25 per page asks for
`per_page=25`; the narrowed empty state's reset drops the search and the
page then shows the plain one. The harness has no server and refuses
every visit, so the stand-in answers at the seam the table gives a table
on no page (`source.visit`): `preview/list-stand-in.ts`, shared by the
frame and the fixture (`preview/data-table*.vue`).

**The root's trims, each marked `shortcut:` in the file:** the card list
(react `list-cards` + `data-table-cards`, 445 lines — a narrow list and a
columns layout draw the grid meanwhile, where react draws cards); the
client-side table; the translatable columns' locale switcher; filters
laid out beside the list; the shared tips (vue's `Tip` and `Reason` each
carry their own popup); the action modal a row runs; the render hooks of
a row's actions. The stand-in holds the scene's records and groups alone:
what it asks for changes, the records do not.

**The sweeps, both against a frame that must stay up until it ends:**
`node preview/parity-sweep.mjs --vue-url http://localhost:8153 --react-url
http://localhost:8135 --out …` over the 182 frozen scenes is the
regression leg for a change to a shared piece; add
`--all-regions --only tables` for the table scenes (92 kept) — possible
only since the frame draws `list`. `--only` alone narrows the default
universe, which never held the tables. A restart of either frame
mid-run kills the run at the scene it is on (I did it once).

**THE FIRST SWEEP OF THE TABLES (2026-12-27, night; the live checkout
against 8135): 92 scenes — 72 SAME, 20 DIFF.** Each listing begins at
the scene's first differing node and stops at eight, so the FIRST cause
of a scene is the one to read. Triage:
- **14 scenes begin at the View button.** Two causes in it: a wrapper
  `span` around its label, and `bg-muted` on react against `bg-accent`
  on vue. The span was ours and is FIXED (`51fac65e97`): the button
  pattern wrapped its label for any defined `pending`, and a trigger's
  props pass `pending: false`, so every trigger drawn as a button — View,
  Filters, the toolbar's More, a row's actions — carried a node react's
  has none of; the rest of each listing was the icon's nodes shifted by
  it. The fill was OURS too, and I first called it the class-2 sync —
  wrongly: react's registry button hovers with `bg-muted` at the tip;
  the `bg-accent` was the vue button pattern's recipe. FIXED in
  `f29b1db5d9` (thirteen pieces now draw with the registry's button).
- **6 scenes begin in a cell** (text-column/8, /12, /16, /17,
  text-formatting/12, /22): a row whose title column shows a placeholder
  had NO row link — the text cell drew the placeholder bare where react
  wraps it (`wrap(<Placeholder …/>)`), so the row had no link for a
  screen reader to name it by, and its click led nowhere. FIXED
  (`b1c6ab7e3c`). My hand measurements never saw it: they asked whether
  the toolbar, the sizes and the first row were right, not every row's
  link.
- **The filters trigger** shows behind those in the scenes that have
  filters: react draws a chip list with `aria-label="Filters"` and a
  count; vue's is the older P1 shape (`filters/filters-trigger.vue`,
  `patterns/filter-button.vue`). The next rung.
- Every scene without a View button and with no placeholder title was
  SAME: headers, rows, every column's cells, selection, menus, the
  pager and the empty state are node-for-node react's.

**The regression sweep on the live checkout read 159 SAME / 6 KNOWN /
17 DIFF** — all 17 in form, infolist and layout scenes. Three read in
full differ in files another session has left MODIFIED AND UNCOMMITTED in
this checkout since 18:46 that day (seventeen files: the date, time and
colour pickers, select, text input, `ui/input.vue`, `ui/field`, the
entry, the copy button moved to `components/copy-button.vue`,
`core/lang/en.json`, `scripts/poll-halogen.sh`). A frame that serves the
live checkout serves those too. None are this lane's; commit by explicit
path, and where one of theirs shares a file with a fix of yours, stage
ONLY your own hunk (lesson 92). The pinned sweeps below are the gate.

**THE GATE IS A PINNED COPY OF THE TIP, not the live checkout:**
```
git worktree add --detach /tmp/halogen-c7-gate <tip>
ln -s <repo>/node_modules /tmp/halogen-c7-gate/node_modules   # never npm there
# packages/vue/vite.gate.config.ts, in that worktree:
#   import { mergeConfig } from 'vite'; import base from './vite.preview.config';
#   export default mergeConfig(base, { cacheDir: '/tmp/halogen-c7-gate-cache' });
(cd /tmp/halogen-c7-gate/packages/vue && npx vite --config vite.gate.config.ts --port 8154 --strictPort)
(cd /tmp/halogen-c7-gate/packages/vue && node preview/parity-sweep.mjs --vue-url http://localhost:8154 --react-url http://localhost:8135 --out …)
```
The cache of its own is what the runbook's recipe lacks: without it a
second frame writes its optimized dependencies into the live frames'
`node_modules/.vite`. Remove the worktree and its link when done — a link
like that is what emptied this checkout's node_modules (lesson 89).

What remains after the root:
- **Retire the P1 toolbar pieces** under `components/tables/` with a
  supersession note — first re-point `preview/scene.vue`, which still
  draws them in its own hand-assembled table.
- **The cards** (`list-cards`, `data-table-cards`): narrow is cards on
  react's side; the grid has no narrow reference until they land.
- **The action modal** (`actions/action-modal`) and the import and export
  dialogs close the disclosed trims (`runner.modal`,
  `useResourceActions.dialog`); then the root's remaining trims.
- **The rest of the shell** is unported: `nav-main` (429),
  `app-sidebar` (201), `app-sidebar-header` (237), `tenant-menu` (300),
  `top-navigation` (93), `shortcut-sheet` (143). The harness's shell is a
  fixture with the user's menu over it.
- R2 to R4 per the ladder above.

Lessons 63 to 91 came out of these landings; 64, 65, 68, 71, 72, 79, 85
and 86 are the ones that will bite again.

**THE VISUAL BAR (the owner, through the lead, 2026-12-26):** the vue
tables must LOOK like the demo's (demo.halogenhq.dev/admin/forge/audience,
as the owner sees it in Brave). `/tmp/react-scenes/tables/` is upstream's
own render of every table region. So from here through R4 every landing
runs BOTH gates: the DOM sweep proves structure, and a SCREENSHOT of the
vue render beside the matching corpus scene proves the look. The layers
to carry: row density and hover states, column rhythm and header weight,
badge tones in status cells, the toolbar (the P1 pieces, once the list
toolbar lands), the pagination chrome. A screenshot is captured wide and
narrow; name it `table-<region>-{vue,react}-<scene>.png` in the tsumiki
repo root and name it in the commit.

**Guardrails (the lead's):** port BEHAVIOUR from the tsumiki bridge's
walked table (HalogenTable: the sort round-trip, the inline-PATCH
cells, the fresh-row contract) and follow fork conventions on
structure, as the form batch did. P4 stays @Coder8's.

**Sharing the worktree with @Coder8:** stage by explicit path;
`preview/parity-sweep.mjs` is theirs.

## Where we are (2026-12-25, after the multi-factor walk — supersedes the lines below)

P1 and P2 CLOSED and collected. **P3 CLOSED on this branch**: the
multi-factor set is WALKED and LANDED at tip `7ddf46b0a5` (three
commits, pushed; the lead has not collected them yet):

- `d5f5f57a2a` fix — a dialog that mounts already open is a sheet on a
  phone (the shared `ResponsiveDialog` pattern).
- `f79568a595` feat — the multi-factor set walked; the fixture's email
  challenge; a host provider's action hands over its trigger; the board.
- `7ddf46b0a5` fix — a multi-factor confirmation closes after its action.

The walk's record and its lessons are under "The multi-factor walk".
Gate at that tip: types:check, check, build:preview, core tests on node
26 (105 files, 1452 tests), walked at 1440 and 390.

WHAT IS OPEN, in the order to take it:
1. **The sweep as a repeatable script** (@Coder8, started 2026-12-25 —
   under "The parity sweep as a tool").
2. **The drift measurement**: the fork's react (8135) against
   upstream's (8133), same upstream corpus.
3. **P4** (global search + notifications), which the lead sends.
4. Smaller, from the walk: the filters popup's SHEET branch
   (`filters-popup.vue`, `v-if="sheet"`) could not be walked — nothing
   outside the filters folder mounts its trigger yet. Walk it the day
   the list toolbar lands (`sheet={narrow}` in react's `list-toolbar`).

NOTE FOR @CODER8: we share this worktree. Stage by explicit path.

## Where we are (2026-12-25, @Coder7's sign-off — supersedes the lines below)

P1 and P2 CLOSED and collected. P3: the activity timeline, the auth frame,
THE FORM BATCH (the renderer and every control it draws), the login page
and register / request-reset / reset / confirm-password are LANDED, and all
but the last few are collected by the lead. The FROZEN-SCENE FRAME is in and
collected (the harness draws the conformance corpus; see its section below).

WHAT IS OPEN, in the order to take it:
1. **THE MULTI-FACTOR SET — written, typechecked, committed as WIP, NOT
   WALKED** (tip `wip(vue): the multi-factor settings and their two pages`).
   The walk plan is under "The multi-factor continuation" below. Walking
   and landing it CLOSES P3.
2. **The sweep as a repeatable script** — the successor's first tooling
   task (under "The parity sweep as a tool").
3. **The drift measurement**: the fork's react (8135) against upstream's
   (8133), same upstream corpus — what the contract sync must carry.
4. Then P4 (global search + notifications), which the lead sends.

The older status lines that follow are kept for the record of 7a-7c.

P1 CLOSED. P2 7a CLOSED (collected), 7b CLOSED (all seven entry kinds; slice 4 =
repeatable, collected), harness upgraded (panel chrome + /progress board, collected).
P2 CLOSED (7a-10 collected by the lead, 2026-12-24; the contract's RecordNavigation
type and the resource's withoutRecordNavigation join on the contract sync). P3:
3.1 the activity TIMELINE collected (the log's index page is the table slice's).
3.2a the auth frame walked and collected (@Coder6, 2026-12-24). The form auth
pages that waited on the form slice have landed since (see above).

7c cuts (each waits for its slice, disclosed in the commits): the section's own save
and its header/footer actions (form-side), a section's record action and an entry's
suffix action (7d), an entry's fallback locale (already a disclosed shortcut in
entry.vue). The lazy section's WhenVisible path is unwalkable on the harness — the
fixture carries the loaded states; the skeleton + writing paths draw.

7c brief (@Coder5's scoping, 2026-12-24 — react files read, nothing ported yet):
- The spine is components/infolist-renderer.tsx (345 lines): InfolistRenderer →
  Items (per-component grid items via core gridItem/placement/shownComponents) →
  Layout (switch over section/grid/group/flex/fused/fieldset/tabs/wizard). Port it
  as infolist-renderer.vue with a Context object (values/urls/lazyEntries/columns/
  nested) passed down; renderSchema for repeatable threads back into Items — the
  entry side already accepts it (entry.vue → entry-content.vue → repeatable-entry.vue).
- PREREQUISITE primitives NOT yet in vue (port these first, one per commit):
  patterns/section.tsx (Section: card/compact/flat variants, collapsible via
  ui/collapsible — check the vue wrapper supports keepMounted + #render trigger;
  header/footer/aside/secondary) and SectionBody; fields/section.tsx
  (SectionLayout: persistCollapsed via useRememberedKey, useBrowserState open state,
  an `invalid` capture listener that expands). FOR THE INFOLIST TRIM: onSave/saving/
  footerActions/headerFormActions are form-side (fields) — cut them; renderRecordAction
  waits for 7d. Then layouts/fieldset.tsx (22 lines), flex.tsx (72, exports flexItem —
  check if it graduates core-ward), tabs.tsx (133, Tabs + Tab wire shapes).
- Also check: vue fields/ has no section.vue yet; ui/collapsible API vs react's
  render-prop trigger; `section-card`/`--section-inset`/`text-section-title` classes
  come from the panel stylesheet (harness already loads it).
- Walk: extend the scene with an infolist fixture (sections incl. a lazy one, a
  fieldset, a flex row, tabs) — renderSchema for repeatable is now real: pass the
  renderer's own. LazySection uses inertia's WhenVisible (vue3 has it) + useIsWriting
  (lib/writes.ts ✓ ported).

## The porting rules (owner rulings, carry forever)

1. CORE-FIRST: packages/core holds the framework-free logic (235+ modules). Before
   porting any react lib file, check core. Framework-free logic core lacks gets
   GRADUATED core-ward (fork commit + upstream-PR candidate ledger in the lead's
   plan). Duplicated logic in two renderers is a bug — graduate, never copy.
2. MECHANICAL LIB: react's 97 .ts files — 40 verbatim, 57 hooks-only → the #852
   hook→composable mapping. Port a feature's lib first, then its .tsx layer.
3. VUE IDIOMS WIN: when authoring components, Vue idioms over react-JSX patterns
   (the predecessor caught themselves slipping three times in one session and
   deleted the file rather than land degraded code — do the same).

## Walk/collection contract

- Staged commits, push per slice (origin = iamlasse/halogen). NO force-push, ever.
- Gate before landing: npm run types:check (packages/vue), npm run check
  (packages/vue), npm test (@halogenhq/core) — all must pass.
- Headed screenshots on the preview harness (npm run dev:preview, port 8130) at
  wide + narrow; a11y tree where structure matters.
- The lead collects every landing: independent gate, screenshot review, diff
  review (security scan included), ff-merge.

## Known ledger items

- codes module: fork core has no ./codes entry — nameOf/codes render raw until it
  graduates (disclosed shortcut in text-item.vue).
- Contract drift: fork TextColumn's contract lacks nameOf (v1 vs upstream main).
- Upstream main's filters.ts carried wholesale with promotedFilters TRIMMED (the
  fork schema predates contract v1's promoted field); the trim point is commented
  by the import block — restore on the next contract sync.
- Check the branch tip before collecting: the predecessor's last vitest run may
  have stalled mid-push.

## The form-slice brief (the mandate's biggest batch — @Coder6's sign-off, 2026-12-24)

The lead approved opening it as its own batch. Everything below was scoped with the
files open; sizes are line counts of the react reference.

SIZING:
- packages/react/src/components/form (port whole, no tests): form-renderer.tsx 746,
  form-field.tsx 517, resource-form.tsx 383, conflict-dialog.tsx 131,
  locale-switcher.tsx 101, suggestions.tsx 144, form-actions-bar.tsx 51,
  field-placeholder.tsx 32, form-chunks.ts 57, form-actions.tsx.
- packages/react/src/components/fields: the 37 field/layout controls, ~11.4k lines
  — text-input, textarea, select(-parts/-relationship/tree-select/table-select),
  checkbox(-list), radio, toggle(-buttons), slider, tags-input, key-value,
  one-time-code-input, date-time-picker, date-range-picker, time-picker,
  color-picker, code-editor, markdown-editor (+ editor-toolbar), file-upload
  (+ file-drop-zone, file-items), image-editor, repeater, item-list, sortable,
  option-form, builder, form-actions(+trigger), field-label, grid, section,
  tree.
- ALREADY IN PLACE on the vue side: lib/use-form-store.ts (wraps core's FormSession
  — useFormStore/useFormSelector/useFormField), use-field-focus, use-focus-first-error,
  use-kept, form-width; core carries the whole logic layer (form-store, form-session,
  form-values, form-merge, form-item, form-patches, form-locales, field-text, expr,
  mask, width) — the controls wrap CORE, per the core-first rule; graduated pieces go
  core-ward with fork commits + upstream-PR candidates.

ORDER (control-first, the auth pages as the proving ground):
1. field-label + the text family first (text-input, textarea, select), one control
   per commit with vue-tsc + check + a headed walk each. The auth forms carry text
   fields alone, so login.vue lands as soon as they do — IT IS THE PROVING GROUND:
   the frame-draft takeover (login's plain-form handover, useEffectEvent → a
   layout-equivalent in Vue), the pipeline the harness can't serve (disclose; the
   tsumiki bridge's walked login/reset pages are the behavioral references —
   tsumiki-packages-rust-port/packages/shadcn/vue/src/components/tsumiki/:
   login-form, register-form(-2), forgot-password-form, reset-password-form,
   confirm-password-form, form-dialog, profile-form, entity-settings-form — the
   fields' collected-and-walked counterparts).
2. Then the auth pages in the lead's order: register, request-password-reset,
   reset-password, confirm-password — each a small form + AuthLayout, which is
   landed and walked.
3. Then the heavy controls in value order: select family, date/time family,
   one-time-code-input (multi-factor needs it), checkbox/radio/toggle family,
   tags-input, key-value, repeater/item-list/sortable, file family (the audit's
   heavy defer), color/code/markdown/image editors, builder. The multi-factor set
   (multi-factor-authentication.tsx 652 + recovery-codes-dialog 67 + the challenge
   and setup pages) opens once one-time-code-input lands.
4. form-renderer + form-field port alongside step 3's consumers: renderer's layout
   walk (sections/tabs/wizard/callout/content/fused-group/table-of-contents) is the
   infolist renderer's shape with the form store behind it — reuse infolist-items/
   infolist-layout patterns; the field-side half (form-field's BuiltinField/List/
   Range/Host branches) grows one branch per control that lands.
5. resource-form (383) lands with the create/edit pages, after the renderer.

TRAPS THE SESSION EARNED FOR THIS BATCH:
- Uncontrolled collapsibles (and likely other ui-sdk parts) don't bind through the
  renderer's wrapper chain — control state from outside (lesson in 9's walk).
- The harness fakes page props: full SharedProps can't be typed at a tag — pages
  under the harness walk as their bodies, disclosed (the email prompt did).
- Gate = tsc AND check on ONE exit code; check before commit (twice landed a
  formatter pass late).
- InfiniteScroll needs page-level scrollProps; WhenShown is landed and walked.

## Session-earned lessons (@Coder4's sign-off, 2026-12-24)

1. The react reference files for 7a's remainder were ALREADY READ — re-read
   entry.tsx (232 lines), text-entry.tsx (179), field-value.tsx (197) first;
   don't guess.
2. THE JSX-LEAK TRAP: porting react→Vue late in a long session leaks JSX into
   computed and template code. Write ONE file at a time and typecheck between
   files. If you catch a JSX reflex, DELETE rather than fix forward.
3. Emits can't return values — callback data (server field errors) goes through
   a function prop named AWAY from the onXxx convention (saved-view-name-dialog's
   `save` prop is the house example).
4. Wrapper components (grid, toolbar, any slot-passer): check the slot actually
   RENDERS before walking further — that bug class passes every static check;
   only the headed walk catches it. (Hit twice more in 7a/7b: the scene once
   didn't pass renderSchema to its fixture EntryViews.)
5. Commit messages: backticks inside a double-quoted -m EXECUTE as command
   substitution (one word was eaten in 62718d9630, already pushed — left as-is,
   no force-push). Quote the message or use a heredoc.
6. The browser viewport persists across navigations — confirm the size before
   every screenshot; two got mislabeled by trusting the last resize.
7. Harness gotchas: gap-x-* utilities don't compile in the preview build (use
   gap-3); /progress is the owner's at-a-glance surface — update progress.ts
   statuses with EVERY landing, and rerun `node preview/counts.mjs` when files
   port. Deferred by design: SharedTips/Reason (tables), LazyPlaceholder (lazy
   columns), CodeMirror code entry (needs the dep's approval).

## Session-earned lessons (@Coder6, 2026-12-24, 7c)

8. A STRING ref on a component inside another component's forwarded slots
   (`<template v-for="(_, slot) in $slots" #[slot]>`, the ui wrappers' house
   pattern) warns "ref cannot be used on hoisted vnodes" and never fires. A
   FUNCTION ref through the same path works — use `:ref="(i) => (x = i)"`.
9. The h() closures a renderer needs (renderSchema, a tab's columns) are house
   style — scene.vue and repeatable-entry.vue both already do it; a self-import
   (`infolist-items.vue` importing itself) works for the recursion.
10. The playwright-mcp profile is one-per-machine and another session may hold
    it; browser-use's own Chromium drives the harness fine (set the viewport
    with Emulation.setDeviceMetricsOverride, save evidence shots from
    capture_screenshot()).
11. WhenVisible needs a real partial-reload page; on the harness, hand the lazy
    section its loaded states instead of walking the ask.

## Session-earned lessons (@Coder6, 2026-12-24, 7d)

12. The gate must FAIL the chain: a `;` after `npm run check > /dev/null 2>&1`
    let a red typecheck through to the commit once — the check's exit decides,
    and `set -e`-style chaining doesn't survive an `echo OK=$?` tail.
13. The actions render as LINKS in the link view — query `a` as well as
    `button` when the walk looks for a trigger.
14. `<component :is>` takes a component or a vnode fine, but a NULL is the
    "locateUnresolvedAsyncRoot" crash — guard the slot before it reaches :is.
15. A half-patched scene in HMR poisons the console with errors the reload
    won't repeat: judge console output after a clean load.
16. Slice 8 taught two gate habits: the package's newer catalog keys go in core's
    en.json with a "fork predates" commit (the list's keys did it first), and a
    failed heredoc compound can silently drop an earlier step — re-verify the
    file, not the intent.

## Session-earned lessons (@Coder7, 2026-12-24, the form slice)

17. LAW (lead's restatement): a control's VALUE prop is typed `unknown` — the
    entries' convention — never FormDataConvertible. The latter compiles the
    prop to a null-ARRAY type, and Vue's boolean casting then turns an
    empty-string binding into TRUE: the store held '' and every input showed
    the word "true". `unknown` compiles to type null and no cast happens.
    Every remaining control and the renderer's field wiring follows this.
17a. LAW (promoted after three strikes, lead's word): an OPTIONAL prop typed
    with a giant union (Icon's lucide-name union is the repeat offender)
    always explodes — TS2590, the union too complex to represent, at the
    defineProps. The house pattern: ride the unions inside ONE object prop
    (`look?: SwitchLook` on toggle-switch.vue, the `component` object on
    field-note.vue, `part: FieldSlot` on field-slot.vue) — an object type
    holds them fine; a direct optional union prop never does.
18. ui-sdk primitives that ElementPart-wrap a styled component compose through
    the `#render="{ props, children }"` slot — bind `v-bind="props"` on the
    styled component and render `children` inside it (combobox-chip.vue's
    remove button is the house example). State comes through `#default`.
19. A composable (onMounted-subscribing, like useSnapshot) called inside a
    computed throws at runtime — call it at setup's top level and bridge with
    a computed. The computed must TOUCH the snapshot ref (`void form.value`)
    when its reads go through the store's methods: the methods aren't
    reactive; only the snapshot's identity is.
20. The select's number field narrows itself by design (`fieldWidth` →
    max-w-field-number): a narrow Seats group in the fixture is correct, not
    the wrapper-chain trap.
20a. Fixture ids must be unique across the WHOLE scene, or scope every walk
    query to its fieldset (`[data-halogen-field=…]`): the range picker's
    "calendar closes after one pick" reading was the STANDALONE end field —
    getElementById returns the first of the duplicated ids. The
    `[data-halogen-field=…]` attributes exist for exactly this.
21. Trim ledger for the select slice: react's `virtualFocus` on the plain
    select has no vue primitive equivalent — the list draws open and
    focus-free as the vue primitive gives it (lead-accepted). The
    relationship, tree and table selects stand in as the searchable variant
    over their local options until their slice brings the optionsUrl search.
    The ui combobox-chip gained a `removeLabel` prop so a chip's remove names
    what it takes out, as react's ChipRemove did. Beside the trims: any
    control walk that types into the fixture form arms the leave-prompt
    fixture — the next navigation opens a beforeunload dialog that freezes
    the page. Accept it (Page.handleJavaScriptDialog accept=true) or clear
    the dirty field before navigating, and close open popups before a
    screenshot.
21a. Renderer trims (lead-collected as disclosed): a tab set, a wizard, a
    fused group and a related record's form stack their components
    without chrome; the table of contents, the locale switcher, field
    suggestions, the repeater and builder lists, the content components
    and the host (custom) fields wait for their slices. The registry's
    end addon carries `-0.3rem` so its button sits ~3px inside the
    border — the addon box, not the content, is the 4px the form reports
    past its edge; same classes in react, by design.

22. A `defineProps()` default may reference NEITHER a local constant
    (`columns = FORM_COLUMNS` → a compile error) NOR another prop
    (`optionsUrl = resourceUrl` → "resourceUrl is not defined" at
    mount). vue-tsc AND the lint pass both; only the browser build
    refuses, and the scene then fails to mount with an EMPTY app root and
    no overlay for the second kind. Inline literals; a computed for
    "defaults to" (`optionsUrl ?? resourceUrl`).
23. When the harness shows an empty page: install a console.error +
    error + unhandledrejection hook, then re-import `main.ts` through
    `/@fs/<abs path>/preview/main.ts?t=<now>` and read the non-warn
    entries. The infolist renderer's "Slot default invoked outside of the
    render function" warnings are pre-existing noise.
24. A control brings its OWN heading, helper text and error (ported whole
    from react). The dispatcher must draw it bare: wrapping it in a
    second `Field` with a heading doubled every label, and the DOM counts
    (54 labels) looked plausible — only the screenshot showed it. Count
    labels against the fixture's field list, and read every screenshot.
25. A composable called inside a `.map()` that runs at setup reads every
    `const` above it: moving `zone` below `ends` was a temporal dead zone
    crash. Re-walk a component after it moves onto a new context, even
    when the typecheck is green.
26. Fixture icon names must exist in the installed lucide: upstream
    renames them (`circle-help` → `circle-question-mark`,
    `paper-airplane` → `send`), and a missing one is only an unhandled
    rejection — the icon silently never draws. Check with
    `ls node_modules/@lucide/vue/dist/esm/icons/<name>.mjs`.
27. A `#render` slot hands `{ props, children }`: draw BOTH. A handle
    whose button took `props` but not `children` was a 0-width button
    that still dragged.
28. The board (progress.ts) is the owner's surface and oxfmt reflows its
    lines: a scripted string replace misses silently. Edit it with the
    Edit tool against the file's current text, and grep the statuses back
    before committing. (Five slices sat at "queued" after collection
    until this was caught.)
29. `cd packages/vue && … ; cd ..` lands in `packages/`, not the repo
    root. Use absolute paths in every compound shell command in this repo.
    And with LITERAL paths for `git add/commit/push`: the secret-box guard
    refuses a commit whose repo path hides behind a variable.
30. THE GATE NOW HAS FIVE LEGS (lead-adopted): `types:check`, `check`,
    `build:preview`, core tests on node 26, and the headed walk. The build
    is the only leg that catches lesson 22.
31. Prop precedence with a primitive's render slot — CORRECTED against
    upstream's own frozen render (the first version of this lesson was
    half wrong). Two different rules:
    - On the NATIVE control the field's attributes win: bind the
      primitive's `control` BEFORE the field's
      (`{ ...control, ...fieldAttrs }`). The password's id was the
      symptom: upstream's input has `id=password`, its label's `for`.
    - On the WRAPPER the primitive's own attributes win in react too:
      upstream's password group carries `data-slot="password-input"`,
      not `input-group`. Restating the wrapper's slot "for parity" was a
      divergence. Bind and leave it.
    And compose the registry control rather than a bare element: the
    password input drew without the registry's classes (no `h-8`, no
    `text-base md:text-sm`, no placeholder colour) until it went through
    `InputGroupInput` inside the control's render slot, as the date
    pickers do.
31a. When two compositions could both be "parity", MEASURE upstream's
    frozen render (the react frame, `?scene=<region>`) instead of
    reasoning from react's source: the class strings and attributes are
    there to diff. Reading alone produced the wrong half of 31.
32. patterns/button.vue forwards a `render` slot only when one is given
    (it used to drop it silently — hand-off lesson 4's class, third time).
    Before relying on a slot through a wrapper, grep the wrapper for
    `#[name]`/`$slots`.
33. A page that takes over server-drawn HTML can be WALKED: the fixture
    appends the plain shell to `document.body` in `onMounted` (outside the
    app, built with createElement — insertAdjacentHTML trips the security
    hook), focuses it, then mounts the page. A `v-if` swap cannot do it:
    Vue unmounts the old subtree before the new one's `onBeforeMount` runs.
    `onBeforeMount` is the Vue of react's `useLayoutEffect` for state the
    first draw should already hold.
34. RULED BY THE OWNER (it overruled the first ruling, which kept it as
    parity): on the login page the "Forgot password?" link collided with
    the "Or" separator below it — the separator's text box sat 8px inside
    the link and touched the button under it. The separator carries
    `-my-2` because it is made to sit inside a flex gap; the page made it
    the first child of a bare block. FIXED in vue (Login.vue): the social
    block is `mt-4 flex flex-col gap-4` instead of `flex flex-col gap-2`,
    which measures 8px clear above and below the text box, wide and
    narrow. Mind the margin COLLAPSE: as a block's first child the
    separator's negative top margin JOINS the block's own (16 - 8 = 8),
    where a flex gap counts its bottom one (16 - 8); `mt-2` measures 0.
    The same fix is an upstream candidate below.

35. The harness redactor rewrites JSON text like `"password":"…"` to
    `[REDACTED-SECRET-…]` in tool output — a value that reads redacted is
    usually just that key next to a string. Not a code fault.
36. After `goto_url`, the scroll resets: scroll to the subject in the SAME
    call as `capture_screenshot`, and check the viewport width there too.

37. A chain of `v-if` / `v-else-if` ENDS where the next element has no
    branch: the confirm page's `<Form>` drew in every state beside the
    branch that matched, because it carried no `v-else`. Every arm of a
    one-of-these chain needs its directive; read the chain top to bottom
    after writing it.
38. `AuthLinkButton` is the BARE ui-sdk button with the link's classes, as
    react's is. It had been built on the registry pattern button, whose
    default look is the filled primary, so every "quiet" action drew lime
    — the email prompt's log-out too. A wrapper's default variant is a
    choice: check which button a link-like control is built on.
39. Reading a pending button by `.disabled` lies when it is pending: the
    pattern button stays focusable (`focusable-when-disabled`) and says so
    with `aria-busy` and its spinner. Sample with `await`, never a
    busy-wait loop, which blocks the flush that patches the DOM.
40. This harness's toasts are ui-sdk's: query `[data-halogen-toast]`, not
    sonner's `[data-sonner-toast]`.
41. An automated browser holds a WebAuthn request open forever (no
    authenticator answers). To walk a passkey's failure branch, replace
    `navigator.credentials.get` with a rejection through
    `Object.defineProperty(navigator.credentials, 'get', …)`, as a user
    cancelling does.
42. A template cannot reach a global the compiler does not whitelist
    (`URLSearchParams` resolves against the component): build such values
    in the script. And a `<script setup>` constant is invisible to the
    module-scope `<script>` beside it: a page's `layout` function reads
    only what that block declares.

## The frozen-scene frame and the parity sweep (@Coder7, 2026-12-25)

The vue harness draws upstream's frozen scenes now, as the react frame
does: `http://localhost:8130/?scene=<region>&appearance=dark`, ported
1:1 from `packages/react/preview/{main.tsx,client.ts,rest.ts,scene.tsx}`
into `packages/vue/preview/{main.ts,client.ts,rest.ts,frame-scene.ts,
frame.vue}`. It draws the scene kinds whose components have landed
(`form`, `infolist`, `notification`, `renderHook`) and says so, in the
image, for the others.

43. THE CORPORA DIFFER. The react frame on 8133 is built from UPSTREAM's
    checkout (`/tmp/halogen-upstream`, 827 scenes). The fork's own
    `conformance/previews` has 383: 213 names in both, and 84 of those
    DIFFER IN CONTENT (the fork predates upstream's contract). So a
    scene-for-scene file diff against `/tmp/react-scenes` mixes two
    causes unless the corpus is the same on both sides. Three frames
    separate them:
    - 8135 = the FORK's react, on the fork's corpus (`npx vite --config
      vite.preview.config.ts --port 8135` from `packages/react`). vue vs
      this = porting defects only. START HERE.
    - 8133 = upstream's react on upstream's corpus. vue (on upstream's
      corpus) vs this = defects + drift; what the 8135 comparison calls
      identical and this one calls different is DRIFT, for the contract
      sync.
    - The corpus is a setting: `HALOGEN_CONFORMANCE=<folder>` when the
      vue harness starts (the alias `@conformance/` in
      `vite.preview.config.ts`; default the fork's). An alias that eats
      a slash must give one back (`+ path.sep`), and the build rewrites
      the alias into each glob key, so a scene is looked up by the
      suffix every spelling ends with.
44. Compare DOM, not pixels, first: one profiler on both frames (every
    element under `body`: slot, semantic attributes, classes as a
    SORTED set), sequences diffed. Five kinds of difference recur and
    are the UI SDK's own editions, not the port — normalise them or
    they bury the real ones:
    - a hidden `*-form-input` carries its value as an attribute in vue,
      as a child `<option>` text in react; a controlled `<textarea>`
      likewise (value property vs child text);
    - the vue tooltip keeps its closed content in the document (`hidden`),
      react's is absent until it opens;
    - a part's `data-slot`: react's render prop lets the RENDER
      element's name win in some parts (collapsible trigger → `button`)
      and the component's in others (password group → `password-input`).
      MEASURE, never assume;
    - an attribute react prints as `false` and vue omits is real, not
      primitive — check the wrapper forwards it (the select trigger did
      not forward `aria-invalid` or `aria-describedby`).
45. THE VUE UI-SDK FINDS A PART'S ELEMENT BY ITS SLOT NAME
    (`attachRef`: the rendered vnode whose `props["data-slot"]` is the
    part's). So two parts cannot share one element: rendering a chip AS
    the sortable item (react's structure) left the drag dead, and
    forcing the name would orphan the other part. Keep the nested
    element when react merges them, and RE-WALK the gesture after any
    such restructure — the profile said "one element, same classes"
    while the pointer went nowhere.
46. THE REGISTRY CHIP SWITCHES OFF POINTER EVENTS when it HOLDS A
    DISABLED BUTTON (`has-disabled:pointer-events-none`). With the move
    buttons on, the first and last chips always hold one. React's
    tags-input undoes it (`has-disabled:pointer-events-auto …`) and
    the comment says why; I had the classes, lost them in a rewrite,
    and the chips went unclickable. `elementFromPoint` at a handle's
    centre shows what really takes the pointer.
47. The registry's grid forwards its attributes to the GRID, not the
    container: `grid.vue` needed `inheritAttrs: false` (react's
    `GridLayout` spreads `...props` on the inner div). And the form's
    own box is the grid (`data-halogen-form` on `GridLayout`, as
    react's ref'd grid), not a div around it.
48. The dispatcher hands every control the field AS ITS PAGE SHOWS IT:
    `onPage(component, operation, state.required)` (required on this
    page, or when its conditions hold) and `inGroup` (a fused field's
    label is for screen readers). Passing the raw schema loses the
    required mark on conditionally required fields — invisible in a
    fixture that only uses plain `required`.
49. Two render functions lost content a template never would:
    `text-item.vue` returned a bare `<time>` for a date (no tone, no
    prefix/suffix, no `", "` between list items) and cut numbers and
    dates by word limits react never applies; the time control dropped
    the `children` its render slot handed over (lesson 27 again) and
    drew an EMPTY box my walk had read as "an empty value". Mirror the
    react function's branch for branch, then diff the scene.
50. `component :is` reads a STRING as a tag name (lesson 14 named only
    null): a render helper that returns text must return
    `createTextVNode(text)`, never the string.
51. Optional boolean props are `false` when absent, never `undefined`
    (Vue's boolean casting), so a prop whose absence must differ from
    `false` is a union of names: the multi-factor row's badge is
    `state?: 'on' | 'off'`.
52. Relationship loads are part of the field, not a later slice: a
    relationship select (server search, the chosen record's preloaded
    label kept while results change, `useRelatedSearch`) and a
    relationship checkbox list (`useJson` on the field's options
    endpoint) were both drawing nothing. The frame's scenes carry the
    server's answers in `options`, which `previewClient` serves.
53. Harness ordering: several pages on one document fight for the
    focus. The login fixture mounts its page a turn later
    (`setTimeout(…, 0)` in `onMounted`), after every other part has
    taken the focus as it mounted.
54. To read why a page is blank: `Page.addScriptToEvaluateOnNewDocument`
    an error hook, reload, and read `window.__errs`. A probe installed
    that way stays on ITS TAB: open a fresh tab for clean walks.

## The multi-factor continuation (first task — walk, then land)

The pieces are in the tree (see the `wip(vue)` commit's list) and the
harness fixture mounts them at `admin?list=/admin/posts`, under
`[data-halogen-multi-factor]`: four sections, `profile-factors` (wide),
`set-up-required`, `challenge-code`, `challenge-passkey`. The fixture
answers the two URLs the dialogs fetch (`…/app/create` with a secret,
`…/passkeys/create` with a ceremony request) through `http.setClient`,
so the set-up and add-passkey dialogs can be walked LOADED. Evidence of
the untouched state: multi-factor-wip-wide.png (tsumiki repo root).

55. Inertia keeps the flash on the PAGE, beside its props
    (`usePage().flash`), not under `props.flash`. Reading it from the
    props threw inside a computed and blanked the WHOLE harness scene —
    an unwalked piece in the shared scene is a loaded gun. Mount a new
    fixture, then load the scene once before anything else.

What was NOT checked by hand, and how to check it (wide + narrow each):
- `profile-factors`, the four rows. Badges read On/Off against the
  fixture; "3 recovery codes left" under the app row; the passkey list
  shows "Added on … · Last used on …" for one key and only the added day
  for the other. UNVERIFIED: the dates format in the panel's zone.
- "Turn off" and "New recovery codes" open `multi-factor-confirm-dialog`
  (the second DANGER-tinted): cancel closes; the action posts to
  `${base}/app` and `…/app/recovery-codes` (the harness blocks visits).
- "Set up" (the required page, app off) opens the set-up dialog: a
  heading, a QR (`multi-factor-qr-code.vue`, core's `qrCode`), the
  secret in a read-only input with a copy button, the six-slot code and
  "Turn on". UNVERIFIED: that the QR draws; that the code's slots fill;
  the load-failed branch (point the fixture's client at a throw).
- "Turn on" in the email row opens its dialog AND posts `…/email/codes`.
- "Add a passkey" opens the add-passkey dialog: the name field takes
  the focus, the submit stays disabled until a name, and the ceremony
  fails in the harness (walk it by making `navigator.credentials.create`
  reject, lesson 41's twin) — expect the danger toast and the button to
  clear its pending state. "Remove" on a key opens the danger dialog
  with the key's name in its heading.
- The host provider's "Set up" runs an action (a spinning trigger, then
  nothing — the action modal is the disclosed trim).
- `challenge-code`: the six-slot code, "Verify", "Use a recovery code"
  (switches the field, the focus and the page's description),
  "Other ways" → the email factor (`?provider=email`, a Link with
  `replace`), "Back to login".
- `challenge-passkey`: "Use passkey" (refusal → toast, as lesson 41),
  "Use a recovery code", "Other ways", and "Log out" because the
  session is logged in.
- `recovery-codes-dialog.vue` is NOT in the fixture (it needs the flash
  `recoveryCodes`): set `usePage().flash.recoveryCodes` by hand in the
  console, confirm the dialog cannot be dismissed from outside, copy
  and download work, and "I have saved them" closes it.
- After the walk: delete nothing in the react tree; move the pieces
  from WIP to landed with ONE `feat`/`fix` commit that names what the
  walk found. If the fork's react frame has a scene for the profile
  (`users-and-access/profile/profile-page`), run the sweep on it too.

## The multi-factor walk (2026-12-25, @Coder7) — the plan above, carried out

Everything in the plan above was walked at 1440 and 390 and holds,
except the two defects below. Evidence: multi-factor-{profile,confirm,
set-up,add-passkey,recovery,challenge}-{wide,narrow}.png (tsumiki repo
root). No corpus scene covers multi-factor, so react parity is by
source, line for line.

What it found:
- **A dialog that MOUNTS ALREADY OPEN presented as a wide window's
  dialog on a phone.** `useIsBelow` reads the window on mount (by
  design, for hydration) and the UI SDK's dialog takes its presentation
  in the tick it opens. The recovery codes dialog is exactly that case
  — it mounts when the flash arrives — so at 390 it floated mid-screen.
  Fixed in `patterns/responsive-dialog.vue`: none opens before its
  mount. Table of the measurement is in the fix commit.
- **Each confirmation stayed open after its action.** React's closes
  itself; `multi-factor-confirm-dialog.vue` counted on the action
  button, which dismisses nothing. With `preserveState` visits that is
  "Turn off" succeeding with its confirm still up. Fixed: confirm, then
  close.

56. An alert dialog's action button dismisses NOTHING by itself in vue.
    Whoever writes one closes it too: `confirm-dialog.vue` emits
    `close`, the form action trigger clears its own state, the
    multi-factor confirm calls `close()` after `confirm()`. React reads
    the same way in its multi-factor ConfirmDialog, so do not assume
    its other usages prove the button closes.

57. Identify a live dialog the way its owner does: `[role=dialog]
    [data-open]`, the topmost one. `[role=dialog]` with `width > 0`
    matches a dialog mid-exit and the BOTTOM of a stack, so a "Close"
    aimed at the first match closes the wrong dialog and the next read
    says the right one "vanished". I lost the better part of an hour to
    a dialog that was never gone. When a reading contradicts a trap on
    the owning ref, audit the probe.

58. A dialog's presentation is decided EACH TIME IT OPENS, not on each
    render: a sheet left open while the window widens stays a sheet.
    That is react's documented behaviour too. So anything that mounts a
    dialog `open` must already know the breakpoint at that tick.

59. The harness refuses every visit in `before`, and Inertia calls NO
    callback for a refused visit (no `onCancel`, no `onFinish` — its
    `router.visit` returns). Inertia's own `<Form>` recovers, so every
    submit button here clears. Core's `postRun` waits for `onFinish`, so
    a host provider's action button stays disabled for good ON THE
    HARNESS. Same code in react. Not a vue defect; a host that refuses
    a visit in `before` would see it too — the lead's call, core's file.

60. Inertia 3 puts nothing but `href` on a Link: no `data-replace`, no
    `data-method`. Read the visit itself: `router.on('before', (e) =>
    e.detail.visit)` carries `replace`, `method`, `data`. Its `url` is a
    `URL` object — `String()` it before `.replace`.

61. `router.flash({})` is a no-op by Inertia's design; clear a key with
    `router.flash('key', null)`. A fixture that mounts a component twice
    (the profile section AND the set-up-required page both hold
    `MultiFactorAuthentication`) answers one flash twice — two identical
    recovery dialogs stacked. A fixture property, not a defect.

62. `resendUrl` is sent only for a provider that SENDS its codes. An
   authenticator-app challenge rightly has no "Send a new code"; the
   fixture carries `challenge-email` for that case.

63. (table slice) A slot's function closes over a BINDING, not a value.
   `shown = h(Tip, ..., { default: () => shown })` hands the tip the
   tip itself, and it renders itself until the stack runs out — before
   the app mounts, so the harness goes blank with only `Maximum call
   stack size exceeded` and `Invalid array length` to show. React's
   `{content}` captures a value at JSX time. Whatever a slot returns
    must be a `const` of its own.

64. (table slice) A Vue node is a RECORD OF WHAT MOUNTED (its element,
   its instance), not a description of what to mount, as a React
   element is. Keep nodes in a `computed`, or return the same array
   from a slot on each call, and whatever takes the content away and
   brings it back (a tip opening, a line being cut) cannot mount it
   again: the text simply vanished from every cut title, with no error
   at all. Draw the tree AFRESH ON EACH RENDER, in functions the
   template calls (`<component :is="draw()" />`) or in the template
   itself, and let each slot's function make its own nodes. Computeds
   hold values, never nodes. `text-item.vue`'s `<component :is>` over a
   text node is the one old use that survives: a text node is never
   re-mounted.

65. (table slice) ui-sdk's tooltip trigger attaches only to a trigger
   it can focus. A plain `<span v-bind="props">` in Tip's `trigger`
   slot renders NOTHING; the pattern's own fallback span carries
   `tabindex="0"`, which is why it works. Where react writes
   `render={<span />}`, in vue take the default trigger.

66. (table slice) To bisect a blank harness, mount the pieces alone on
   a throwaway page UNDER `preview/` (the dev server's root), with its
   own `PANEL_CONTEXT` provided as a test provides one, and importing
   through the `@/` alias so the modules are the same instances. Each
   try is a second there; through the harness it is half a minute and
   the tab may hang. Delete the page after. Lesson 55's "load the scene
   once" is still the first move; this is the second.

67. (table slice) A table's cell takes no `max-width`, and an
   auto-layout table gives a no-wrap cell its full text. To exercise a
   cut title in a fixture, put a box of a FIXED width inside the cell,
   narrower than the text after the cell's own padding.

68. (table slice) A vue combobox reads `value` and `label` PROPERTIES
   off each item, as the form's selects give them (`listData`); its
   default filter is "contains" over that label. React's select cell
   hands it bare keys and an `itemToLabel`. Ported that way the list
   never narrows. Give it `{ value, label, disabled }` objects.

69. (table slice) A combobox's query stays CONTROLLED, as react keeps
   it: left alone, the vue combobox fills the search with the current
   choice, so typing appends to it. Pass `:query` and handle
   `@update:query` (the text alone) and `@query-change` (text and
   details, which a relationship's search needs), and clear it as it
   opens.

70. (table slice) The harness has no server and lets no visit leave it
   (`router.on('before', () => false)` — which DOES cancel in Inertia 3:
   a global listener's `false` prevents the default). So a cell's write
   showed nothing at all: the owner clicked an option and saw the value
   stay ("it doesn't change the selection on click"), while the click
   itself was sound. `preview/cell-writes.ts` is the stand-in now:
   it follows the column writes the fixtures send and runs the visit's
   OWN optimistic function over the row, so the cell shows what the
   panel shows at once. Give each editable cell its own address (rows
   of different scenes share their keys), call `expectWrite(url,
   record)`, and read the value through `writtenAt(url)`. A visit's URL
   is ABSOLUTE and a cell's is a path: key by pathname and search. What
   it still cannot show: a refusal and its rollback — those need the
   live host. Say which of the two you proved when reporting.

71. (table slice) The mouse is its own walk. Every choose was checked
   with the keys (arrow, Enter) and passed; a CLICK on an option was
   never tried until the owner tried it. Drive each control both ways.
   And gate BEFORE walking: twice a walk ran on a tree the type gate
   had already refused, and the harness went blank.

72. (table slice) A ref a composable returns is UNWRAPPED in a
   template and left alone in a render function. Never write `.value`
   in a template, and make a composable's default the same KIND of
   thing as its provided value (a ref both ways). `usePopupContainer`
   first answered `{ value }` outside a group and a computed inside
   one; a template reading `.value` was right in the first case and
   crashed in the second — it passed on a lone probe and blanked the
   harness exactly where the feature was in use.

73. (table slice) A list's controls take their size from the density
   its GRID carries (`data-halogen-density`, compact by default:
   `defaultLayout(columns, density = 'compact')`). A fixture's bare
   table has none, so a row's trigger drew 28px where react's drew 24.
   Put the attribute on the fixture's table before comparing sizes; the
   menu and its items matched either way.

74. (table slice) ui-sdk's menu parts are `menu-content`, `menu-item`,
   `menu-group`; the `dropdown-menu-*` names are the registry
   wrappers'. Find a popup by its ROLE (`[role=menu][data-open]`),
   not by a slot name guessed from the wrapper. And a visit's trigger
   for a shared menu is the component's `$el`, not the component.

75. (table slice) In a list whose rows share their menus, the SHARED
   menu renders the content — outside the joined group's popup
   container; react does the same. Only a group's OWN menu (no
   `SharedMenus` around) renders in the container. To walk the
   container, mount a joined list without shared menus.

76. (table slice) The sweep is the regression leg for a change to a
   SHARED piece. Changing `Tip`, `Reason` and the action trigger after
   they were collected, I ran @Coder8's script against the live frames
   (8130 and 8135, my edits hot-loaded): 182 scenes, 176 SAME, 6 KNOWN,
   0 DIFF — the reference record, in 875 s. It wants a PINNED worktree
   for a gate; against the live checkout it is a signal, and a
   teammate's in-flight edit can blur it.

77. (table slice) This vue's `vue` export (3.5.47) has no `toReactive`
   in its types, and the package that has it is not one this one
   names. Where the rows' context needs a plain object that reads
   through a computed, a five-line Proxy does it (`followed`, in
   `use-rows-context.ts`).

78. (table slice) An `h()` call is stricter than a template: an
   optional boolean prop wants `false`, never `undefined` (`inline:
   !!inline`); a children array wants nodes, never `null`; and the
   tab index on Inertia's `Link` binds as an attribute object
   (`v-bind="{ tabindex }"`), not as a prop.

79. (table slice) A Suspense boundary takes ONE root from each of its
   slots. Given two, Vue 3.5.47 draws a comment in their place, warns
   `<Suspense> slots expect a single root node.`, and keeps the two as
   the comment's dynamic children — so nothing shows while the content
   loads, and when the fallback holds a component the boundary dies as
   it resolves (it unmounts what never mounted). `components/suspense.vue`
   is fixed; any OTHER `<Suspense>` with a two-root `#fallback` or
   default slot has the same fault. A read-only way to see it: a
   conditional breakpoint in the running page (`Debugger.setBreakpointByUrl`
   with a condition that logs and returns false) — never a debug line in
   `node_modules`.

80. (table slice) A template `ref="x"` writes the element into the setup
   binding of that name. If `x` also holds a composable's result, the
   first re-render reads `.something` off a `div` and throws mid-flush —
   and Vue abandons the rest of the update, so the page looks stale
   (a sort that "does nothing"). Name a template ref after its element
   (`listElement`), never after the thing beside it.

81. (table slice) Two fixtures on one page tag their scenes by the same
   name. Scope every selector and click to the section
   (`[data-halogen-page="table-grid"] [data-scene="…"]`); an unscoped
   one reads the first fixture's scene and reports its numbers.

82. (table slice) A second vue frame against ANOTHER corpus:
   `HALOGEN_CONFORMANCE=<folder> npx vite --config vite.preview.config.ts
   --port 8136 --bypass-lock` from `packages/vue` (Vite's command lock
   refuses a second dev process of one project without it). The fork's
   react has no such switch — for the fork's react on upstream's scenes,
   serve the drift worktree (`/private/tmp/halogen-drift-fork`, the fork
   at `9ad01862a2` holding upstream's corpus) on a port of your own.
   What differs there is the three frames' rule: vue against fork-react
   is a defect, fork-react against upstream (`/tmp/react-scenes`) is
   drift — upstream lays a summary out inline where the fork stacks it.

83. (table slice) A hidden tab freezes CSS animations at frame 0: a menu
   measured in one reads 0.95× and opacity 0. Bring the tab to the front
   (`switch_tab`) before measuring or clicking. And never write a
   table's state from a probe (`table.setSorting(…)`): it is controlled,
   the page's owner never hears of it, and the page throws from then on.
   Read `table.atoms.<slice>.get()`; click by mouse.

84. (table slice) `import.meta.glob` takes its options as a LITERAL
   object — a named constant is refused at transform time and blanks the
   page with only an overlay to say so. One glob with a literal options
   object, then pick the files by name, draws what each corpus holds.

85. (table slice) THE SCOPED GATE IS NOT THE BUILD. `watch()` on a
   destructured prop needs a getter, `watch(() => prop, …)`: vue-tsc,
   oxlint and eslint all pass the bare prop, and the SFC compiler
   refuses it at load — the page is an overlay. Run
   `npm run build:preview` on every NEW `.vue` before walking it.

86. (shell slice) A RENDER SLOT HANDS BACK ITS CHILDREN, and the element
   it draws must draw them: `<template #render="{ props, children }">`
   then `<component :is="element" v-bind="props"><component :is="children"
   /></component>`. An element that renders `props` alone draws empty
   rows with their separators — the owner saw three blank bands in the
   user's menu. The landed shape to copy: `actions/action-menu-item.vue`.

87. (harness) THE HARNESS'S STYLESHEET HOLDS ONLY WHAT THE PACKAGE'S
   SOURCES NAME. A fixture's own classes are silently absent:
   `h-screen` (the shell was never bound to the window), `h-topbar`
   (never generated), `@container/list`. Three more faults of the same
   family sat in every screenshot: the shell's root lacked
   `data-halogen-layout`, and the frame's `index.html` zeroes
   `--topbar-height` on a document without one (a 33 px top bar for a
   56 px one); `main` was not `relative`, so absolutely positioned
   helpers inside it — `sr-only` spans, hidden form inputs — reached the
   document and made it 43,000 px long; and the frame's padding on
   `#app` is a framed scene's, not the fixture's. Set a fixture's layout
   INLINE, mark its root, make its scroller a containing block. When a
   number looks wrong on the harness, read `getComputedStyle` before
   blaming the component.

88. (frames) A DEV FRAME'S TAILWIND SCAN IS START-TIME. Classes first
   named in a NEW file are missing until the frame restarts, and nothing
   else sees it: the sweep compares class names, and a measurement at
   rest never hovers. Check the class in `document.styleSheets`, or
   restart, before judging a look. A restart mid-sweep poisons the run.

89. (worktree) A NODE_MODULES SYMLINK FROM A PINNED WORKTREE INTO THE
   LIVE CHECKOUT is a loaded gun: an `npm ci` in that worktree follows
   the link, and its first step — delete node_modules — empties the live
   checkout's. Symptom: every gate leg exits 127 (`vue-tsc: command not
   found`). First `git status` (is the untracked work intact?), then
   tell the lead, then `npm ci` at the fork root. Never commit on a dead
   gate.

90. (stylesheet) A RULE THAT EXISTS IN ONE EDITION'S ENTRY STYLESHEET
   AND NOT THE OTHER'S is a parity defect until ruled otherwise: diff
   `packages/*/src/css/app.css` (stripping comments). A DOM sweep cannot
   see it — it compares class names, and both editions emit the same
   ones; the computed style is what differs. Measure one target per rule
   on both frames where one exists, and say plainly when a reading is
   derived from the cascade instead.

91. (measuring) `Page.bringToFront` is what makes a harness tab visible
   (`switch_tab` alone does not); a CDP click needs about 90 ms between
   press and release or a ui-sdk dropdown reads open-then-close; a CDP
   Enter needs `text: '\r'` to fire a button's click. `js()` returns
   some strings twice-encoded — decode until it stops being a string.
   And say each URL ONCE into a variable: the same stray quote cost four
   failed probes in one session.

92. (gate) A FILE SOMEONE ELSE IS EDITING takes only your own hunk. A
   `git add` of the whole file commits their work under your name; and
   `git add -p` is no way out when their change sits on the line next
   to yours — git merges both into one hunk, and I staged the removal of
   a function the template still called. Build the content you mean
   (HEAD plus your change), `git hash-object -w` it and
   `git update-index --cacheinfo`; then read `git diff --cached` AND
   `git diff` for that file: the first must be only yours, the second
   only theirs.

93. (gate) A SCRIPTED WRITE IS NOT A WRITE UNTIL IT IS READ BACK. One
   line of a two-part fix vanished between the script and the disk —
   the function landed, the template line that called it did not — and
   the gate stayed green, because an unused function in `<script setup>`
   breaks nothing. The walk would have shown no fix and called it
   mine-to-chase. After writing by script, `grep` for what you wrote;
   prefer the edit tool.

94. (sweep) A DIFF LISTING STARTS AT THE FIRST DIFFERING NODE and stops
   at eight lines. Read the FIRST pair: it names the cause, and the
   rest is usually that node's insert shifting what follows. A scene
   whose listing starts deep in a row is not "more of the toolbar" —
   it is a cell. And hand-picked measurements cannot stand in for the
   sweep: I measured the toolbar, the sizes and the first row of a
   scene and called it equal while six scenes had rows with no link.

## The parity sweep as a tool (the successor's first tooling task)

The lead's ruling: the 182-scene comparison becomes a REPEATABLE script
run after every major slice. It was manual this time; nothing of it is
in the fork. What it did, so it can be rebuilt as a script
(`packages/vue/scripts/parity-sweep.mjs` or a node script under
`preview/`), driving two frames:
- Frames: the vue harness (8130, `HALOGEN_CONFORMANCE` unset or
  `&corpus=fork` for the fork's corpus) and the FORK's react
  (`npx vite --config vite.preview.config.ts --port 8135` from
  `packages/react`). Headless: `agent-browser` or Playwright, one
  context per frame, viewport 1100×900, `?scene=<region>&appearance=dark`.
- Scenes: every file under `conformance/previews/{forms,infolists}` —
  and add `layouts/**` files that hold a `form` — whose components are
  all in the ported set (the list is in the classification step of the
  session; a scene with `Tabs`, `Repeater`, `TreeSelect`, an editor or
  `FileUpload` is skipped and REPORTED as skipped).
- Per scene, on both frames: wait for a stable DOM (poll a hash of the
  profile twice, not a fixed sleep — react draws fields as chunks
  land), then profile: every element under `body` as
  `[data-slot]|tag + semantic attributes (no id/for/aria-describedby/
  class/data-filled/data-v-*) + classes as a SORTED set`.
- Normalise the UI SDK edition's own differences before diffing: a
  `*-form-input` line loses its `value=` and the text node after it; a
  `#text` right after a `[textarea]` is dropped; `[tooltip-content]`,
  `[tooltip-arrow]` and the text after the content are dropped.
- Verdicts: SAME / KNOWN (a short list of scene→reason: the four
  slot-name scenes, `layouts/compose/7`, `infolists/code-entry/1`) /
  DIFF. Print counts and the first differing lines per DIFF; write
  `/tmp/parity-results.json`. Exit non-zero on any DIFF.
- The session's record, to reproduce first: 182 scenes, 176 SAME,
  6 KNOWN, 0 DIFF at tip 78fb736b9d (before the multi-factor WIP).
- Then the same script with the OTHER corpus on both sides gives the
  drift measurement: the fork's react with `HALOGEN_CONFORMANCE` is not
  wired (its `main.tsx` globs its own corpus only) — point a copy of
  the frame at upstream's corpus, or compare the lead's
  `/tmp/react-scenes` against a vue capture on the same corpus.

## Upstream PR candidates (rhythm fixes made in vue first)

The owner ruled these bugs rather than quirks to keep: each is fixed in the
vue page, measured at 390 and 1440, and the react page composes the same
classes, so each one-liner belongs upstream too.

- `packages/react/src/pages/Auth/Login.tsx`, the social block under the
  form: `className="flex flex-col gap-2"` → `"mt-4 flex flex-col gap-4"`.
  Its "Or" separator sat 8px inside "Forgot password?" and touched the
  button under it; now 8px clear on either side.
- `Login.tsx` and `Register.tsx`, the trailing line under the last
  control: `className="text-center text-sm text-muted-foreground"` →
  `"mt-5 text-center text-sm text-muted-foreground"`. It sat 0px from
  the control; `mt-5` is the FieldGroup's own gap.
- `ConfirmPassword.tsx`, the list of other ways to confirm:
  `className="flex flex-col gap-2"` → `"flex flex-col gap-4"`, so the
  "Other ways" separator keeps 8px from the button under it. The same
  list in `MultiFactorChallenge.tsx` has the same classes and the same
  collision; the vue page already takes `gap-4` there. MEASURED in the
  multi-factor walk, on the vue page at `gap-4`: the line sits 26px
  under the links and 17px over the first button. React's `gap-2` is
  8px tighter by the same arithmetic (26/9) — DERIVED, not measured on
  react, since no react fixture mounts the page. The candidate stands
  or falls with the confirm-password one, which is the same structure.
- Evidence: login-{wide,narrow}.png, register-{wide,narrow}.png,
  auth-pages-{wide,narrow}.png (tsumiki repo root).
- `packages/react/src/components/patterns/filter-button.tsx` (`FilterChips`),
  and the same shape anywhere else a chip list's remove renders: keep the
  focus after a chip's remove. React's `onClick={chip.onRemove}` unmounts
  the chip and drops the focus to `<body>`; a keyboard user loses their
  place in the list. The vue port carried a `focusNeighbour` — the next
  chip's remove button (or the previous one at the list's end) takes the
  focus — until 013ae011a4 removed it for parity, on the lead's ruling
  that the affordance is real and belongs UPSTREAM: file for BOTH
  renderers once the owner gives the go on the upstream package. The
  implementation to propose is the removed one (a `data-filter-chip-remove`
  hook and a neighbour-focus on remove); measure its DOM cost first (one
  attribute per remove button).

## @Coder10's sign-off (2026-12-28, the table batch closed — tip `438643138c`+`31f1ad2f23`, pushed)

**The batch's closure, in order of landing** (each walked, each gated on all
five legs — tsc, check, build, core, headed walk — and each sweep clean; the
sweep has been 176/6/0 frozen and 92/0/0 tables from the shared tips onward):
- `26d7cf17bf`/`622b8e5b1c`/`013ae011a4` — the pinned gate's three finds: a
  chip's remove is the registry's button; the tip's default trigger is a
  button; an icon alone sits in the focusable span react renders for it.
- `b879492fb7` — the filters popup's three shapes, and **the inverted
  deferred contract** (the sheet applied on a debounce and closed itself
  under the user's hand; react's deferred returns and the Apply arms).
- `42ab7b26cd` — shared tips: one tooltip and one popover for the rows, the
  sweep's standing DIFF closed, **the sweep fully clean for the first time**.
- `d1cd05cd9c` — the form modal (the dispatcher, the store over the ported
  form session, footer-action stacking, the discard ask).
- `438643138c` — the P1 `components/tables/` pieces retire (−1012 lines).
- `274dd51d8e` — a narrow list draws its records as cards; screenshots
  pixel-identical to fork-react at 390.
- `31f1ad2f23` — a client-side table sorts and searches the browser's own
  records (the narrowing proven with the stand-in answering "asked: nothing
  yet").
- `edd599cb46` — a page's render hooks draw beside its rows' actions.
- `a81ef3f807` — a translatable list's content locale shows in a switcher.
- `31c3a32bca` — a list's filters draw beside it (apply as they change).

**The state:** the table batch's remaining-work list is EMPTY — every
surface, behavior and disclosed trim of the slice is ported, walked and
pushed. The corpus comparison at scale IS the 92/0 sweep. What queues lives
with @Coder9's class-2 patterns tail (their tree, their lane).

**Lessons earned this rotation, numbered from 95:**
95. (probes) `outerHTML.slice(0, N)` cuts off before an element's children —
    a full menu read as empty elements through three frames of diagnosis.
    Read children count and textContent from the SAME element, and never
    conclude from a truncated print. A vite late re-optimization also serves
    a bigger in-memory dep chunk than the disk one of the SAME version —
    chunk size is not staleness. Every frame here binds `::1` only: curl
    `http://[::1]:port`, not 127.0.0.1.
96. (h() + giant unions, HANDOFF 17a's fourth strike) `h(SFC, { action })`
    where `action` is the giant Action union explodes TS2590 even when the
    props object is cast `as never` — cast the COMPONENT (`as unknown as
    Component`). And `h()` fails with a misleading instance-overload error
    when the props carry a key the SFC doesn't declare (an extra
    `onUpdate:open`): strip unknown keys, then vue-tsc is clean.
97. (shared mutable state across a split) where react passes a RefObject
    down (the form modal's submit-button ref), pass a plain box object as a
    prop and let the child fill it through a function ref — a template ref
    on a component holds the component, and `defineProps` is once per SFC.
98. (deferred contracts) when porting a change() handler, diff the
    deferred/live branch ORDER against react line for line: the filters'
    vue port INVERTED it (deferred applied on a debounce — the sheet closed
    itself under the user's hand on every pick). A deferred form never
    applies beneath the user's hand.
99. (fixture walk surfaces) the fixture pages draw the panel's OWN
    renderHooks, so a hook scoped to the page draws on every list of that
    page — honest (a real panel behaves the same) and invisible to the
    sweep (scene pages draw the scene's own panel). The fixture only loads
    the scenes its `names` list names — a new fixture section needs its
    scene added there.

**Still open:** the upstream a11y candidate (chip-removal focus retention)
awaits the owner's go on the upstream package — the draft is in the ledger
above. The measurement lane (fork-react captures, fresh-frame spot-checks)
is @Coder10's when the owner's lane-premise ruling lands on the corpus
comparison; the split goes through the lead. The gate rig (`:8156`/`:8157`,
`/tmp/halogen-c10-gate` + isolated caches) stands until the rotation's
close-out, then tears down per HANDOFF 89.
