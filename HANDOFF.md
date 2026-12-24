# halogen-vue fork lane — crew hand-off (2026-12-24)

The successor continues this branch (crew/vue-primitives, fork iamlasse/halogen).
The parity mandate + batches live in the tsumiki repo:
/Users/lasselarsen/Projects/tsumiki/tsumiki-packages-rust-port
docs/plans/2026-12-23-halogen-vue-parity-inventory.md (P1-P8) and
docs/plans/2026-12-23-halogen-vue-polish-handoff.md (runbook traps — still mostly
valid; the spike-specific ones apply only when the spike's bundle pivots here).

## Where we are

P1 CLOSED (six collected slices: search, Views menu, preview harness, Filters
button + panel, Display control, badge tones + row kebab). P2 slice 7a IN FLIGHT:
part 1 collected (core forValue + vue text-item — per-value tones, dates, numbers);
REMAINING 7a: entry.vue (EntryView wrapper trimmed to the text path), text-entry.vue
(TextEntryContent + CopyButton per react's text-entry.tsx — ALREADY READ by the
predecessor), then field-value.tsx and the entry kinds (7b), then
infolist-renderer + layouts (7c), record-view + peek (7d), record-navigation (8),
the standalone trio (9), failure surfaces (10).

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
