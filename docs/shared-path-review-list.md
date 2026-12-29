# The shared-path review list - the fork vue against upstream vue (2026-12-29)

The 281 paths both renderers hold: 130 byte-identical (nothing to do), and these 151 that
differ - 99 light (<=40 diff lines, most are upstream's newer contract shapes arriving) and
52 heavy (the fields newer contract: use-rows-context, text-input, date-range-picker,
tags-input, checkbox-list, color-picker, toggle-buttons, key-value - the contract-sync shapes).
This list serves either lane premise: the rebase checklist, or the adoption queue. The 204
fork-only paths (multi-factor, header-actions, the dialogs, the file field, page-failed...) are
the port's capital and upstream's candidates - inventoried separately.

## (root) (30)

- [ ] `import-dialog.vue` - HEAVY 228 diff lines: const TransferOptions = lazyPart(chunks.transferOptions);
- [ ] `export-dialog.vue` - HEAVY 178 diff lines: const TransferOptions = lazyPart(chunks.transferOptions);
- [ ] `record-neighbours.vue` - HEAVY 158 diff lines: const formattingLocale = computed(() => locale.value.formattingLocale);
- [ ] `sub-navigation.vue` - HEAVY 128 diff lines: const FADE = [
- [ ] `record-view.vue` - HEAVY 88 diff lines: const {
- [ ] `account-deletion.vue` - HEAVY 81 diff lines: const RESUME = 'delete_account';
- [ ] `infolist-renderer.vue` - HEAVY 72 diff lines: const slots = defineSlots<{
- [ ] `network-status.vue` - HEAVY 69 diff lines: const online = ref(true);
- [ ] `recovery-codes-dialog.vue` - HEAVY 59 diff lines: const codes = shallowRef<string[]>([]);
- [ ] `confirm-dialog.vue` - HEAVY 58 diff lines: const {
- [ ] `multi-factor-authentication.vue` - HEAVY 54 diff lines: const BASE = 'multi-factor-authentication';
- [ ] `notification-actions.vue` - HEAVY 53 diff lines: const { actions, panelPath, onAction, onClose } = defineProps<{
- [ ] `record-navigation.vue` - HEAVY 53 diff lines: const RecordNeighbours = lazyPart(chunks.recordNeighbours);
- [ ] `host-component.vue` - HEAVY 51 diff lines: const panel = usePanel();
- [ ] `error-boundary.vue` - HEAVY 42 diff lines: const failure = ref<{ error: unknown } | null>(null);
- [ ] `icon.vue` - HEAVY 42 diff lines: const lucide = new Map<string, Promise<IconNode>>();
- [ ] `host-element.vue` - 39 diff lines: const form = useFormContext();
- [ ] `failed-notice.vue` - 28 diff lines: const emit = defineEmits<{ retry: [] }>();
- [ ] `toaster.vue` - 28 diff lines: LoaderCircleIcon v-if="dataOf(item).run" aria-hidden="true" class="animate-spin" /
- [ ] `panel-link.vue` - 27 diff lines: const source = {
- [ ] `record-changed-banner.vue` - 26 diff lines: const { change, conflicts } = defineProps<{
- [ ] `suspense.vue` - 24 diff lines: import { Suspense as SuspenseBoundary } from 'vue';
- [ ] `aliased-icon.vue` - 23 diff lines: const {
- [ ] `leave-prompt.vue` - 23 diff lines: const DiscardDialog = lazyPart(() => import('@/components/actions/discard-dialog.vue'));
- [ ] `part-boundary.vue` - 22 diff lines: const t = useTranslator();
- [ ] `unknown-component.vue` - 21 diff lines: const retry = inject(RETRY_HOST_PART, undefined);
- [ ] `browser-suspense.vue` - 19 diff lines: import { useIsHydrated } from '@/lib/use-hydrated';
- [ ] `submit-button.vue` - 15 diff lines: const { pending = false } = defineProps<{
- [ ] `loading.vue` - 12 diff lines: import { onBeforeUnmount, onMounted } from 'vue';
- [ ] `page-failed.vue` - 12 diff lines: const t = useTranslator();

## actions (5)

- [ ] `actions/record-view-modal.vue` - HEAVY 107 diff lines: const { view, open, finalFocus, onClosed } = defineProps<{
- [ ] `actions/view-modal.vue` - HEAVY 67 diff lines: const RecordViewModal = lazyPart(chunks.view);
- [ ] `actions/page-header-actions.vue` - HEAVY 54 diff lines: const {
- [ ] `actions/discard-dialog.vue` - 28 diff lines: const { open } = defineProps<{
- [ ] `actions/action-chunks.ts` - 16 diff lines: import type { Action } from '@halogenhq/core';

## columns (4)

- [ ] `columns/text-input-column.vue` - HEAVY 76 diff lines: function textOf(value: unknown) {
- [ ] `columns/editable-cell.vue` - HEAVY 58 diff lines: const { column, value, record, edit } = defineProps
- [ ] `columns/toggle-column.vue` - 32 diff lines: const { column, value, write } = defineProps<ColumnCellProps<ToggleColumn>>();
- [ ] `columns/checkbox-column.vue` - 19 diff lines: const { column, value, write } = defineProps<ColumnCellProps<CheckboxColumn>>();

## entries (6)

- [ ] `entries/field-value.vue` - HEAVY 185 diff lines: const { component, value, optionLabel } = defineProps<{
- [ ] `entries/code-entry.vue` - HEAVY 61 diff lines: const theme = EditorView.theme({
- [ ] `entries/key-value-entry.vue` - 24 diff lines: const rows = computed(() => (isObject(value) ? Object.entries(value) : []));
- [ ] `entries/icon-entry.vue` - 20 diff lines: const format = computed(() => ({ ...component, size: component.size ?? 'lg', labelBooleans: true }) as IconFormat);
- [ ] `entries/color-entry.vue` - 9 diff lines: div v-else class="flex text-foreground"
- [ ] `entries/image-entry.vue` - 8 diff lines: div class="flex text-sm"

## fields (17)

- [ ] `fields/text-input.vue` - HEAVY 383 diff lines: const textOf = (written: unknown) => (written == null ? '' : String(written));
- [ ] `fields/date-range-picker.vue` - HEAVY 353 diff lines: const { component, context } = defineProps<{
- [ ] `fields/tags-input.vue` - HEAVY 336 diff lines: const LEAVING = new Set<string>(['focus-out', 'outside-press', 'window-blur']);
- [ ] `fields/checkbox-list.vue` - HEAVY 308 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled, optionsUrl, recordKey } = defineProps<{
- [ ] `fields/color-picker.vue` - HEAVY 271 diff lines: const HEX = '#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})';
- [ ] `fields/toggle-buttons.vue` - HEAVY 260 diff lines: const sizes: Record<ActionSize, 'sm' | 'default' | 'lg'> = { xs: 'sm', sm: 'sm', md: 'default', lg: 'lg' };
- [ ] `fields/key-value.vue` - HEAVY 258 diff lines: const toRows = (given: unknown): Row[] => {
- [ ] `fields/radio.vue` - HEAVY 146 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
- [ ] `fields/file-drop-zone.vue` - HEAVY 143 diff lines: export function accepted(types: string[], image: boolean) {
- [ ] `fields/one-time-code-input.vue` - HEAVY 131 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
- [ ] `fields/form-action-trigger.vue` - HEAVY 128 diff lines: const { action, state, store, place } = defineProps<{
- [ ] `fields/time-control.vue` - HEAVY 114 diff lines: const { component, label, id, value, change, blur, describedBy, invalid, disabled } = defineProps<{
- [ ] `fields/section.vue` - HEAVY 111 diff lines: const {
- [ ] `fields/time-picker.vue` - HEAVY 92 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
- [ ] `fields/textarea.vue` - HEAVY 77 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
- [ ] `fields/slider.vue` - HEAVY 73 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
- [ ] `fields/checkbox.vue` - HEAVY 52 diff lines: const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{

## filters (3)

- [ ] `filters/filters-popup.vue` - HEAVY 108 diff lines: const emit = defineEmits<{
- [ ] `filters/select-filter.vue` - HEAVY 53 diff lines: const FilterCombobox = lazyPart(() => import('@/components/filters/filter-combobox/filter-combobox.vue'));
- [ ] `filters/ternary-filter.vue` - 14 diff lines: const props = defineProps<FilterProps<import('@halogenhq/core/filters').FilterOf<'TernaryFilter' | 'TrashedFilter'>>>();

## form (1)

- [ ] `form/form-renderer.vue` - HEAVY 156 diff lines: const FORM_COLUMNS: ResponsiveCount = { default: 1, md: 2 };

## layouts (3)

- [ ] `layouts/tabs.vue` - HEAVY 131 diff lines: const { component, tabs, renderTab } = defineProps<{
- [ ] `layouts/custom-layout.vue` - HEAVY 56 diff lines: const { component, slots } = defineProps<{
- [ ] `layouts/fieldset.vue` - 23 diff lines: const { component, class: className } = defineProps<{

## patterns (11)

- [ ] `patterns/action-button.vue` - HEAVY 123 diff lines: className?: string;
- [ ] `patterns/calendar-months.vue` - HEAVY 79 diff lines: const choices = [
- [ ] `patterns/banner.vue` - HEAVY 66 diff lines: const {
- [ ] `patterns/empty-state.vue` - HEAVY 45 diff lines: class?: string;
- [ ] `patterns/popup-search.vue` - 38 diff lines: } = defineProps<{
- [ ] `patterns/description-list.vue` - 36 diff lines: const { items, class: className } = defineProps<{
- [ ] `patterns/status-badge.vue` - 29 diff lines: :class="cn('status-badge', colorClass(color, 'subtle'), className)"
- [ ] `patterns/sheet.vue` - 28 diff lines: const { showCloseButton = true } = defineProps<{ showCloseButton?: boolean }>();
- [ ] `patterns/fallback-locale.vue` - 15 diff lines: span class="sr-only">{{ t('forms.locales.fallback', { locale }) }}</span
- [ ] `patterns/chip-remove.vue` - 12 diff lines: defineProps<{ label: string }>();
- [ ] `patterns/spinner.vue` - 11 diff lines: const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();

## table (5)

- [ ] `table/use-rows-context.ts` - HEAVY 437 diff lines: const ROW_ACTIONS_LABELED_FROM = '4xl';
- [ ] `table/use-table-layout.ts` - HEAVY 99 diff lines: const layoutKey = computed(() =
- [ ] `table/use-row-expansion.ts` - HEAVY 72 diff lines: const RowExpansion: Component = defineAsyncComponent(() => import('@/components/table/row-expansion.vue'));
- [ ] `table/data-table-scroll.vue` - 24 diff lines: const { props: only } = defineProps<{
- [ ] `table/data-table-header-tooltip.vue` - 11 diff lines: const { text } = defineProps<{ text: string }>();

## ui (66)

- [ ] `ui/tabs/tabs.vue` - 21 diff lines: const {
- [ ] `ui/empty/empty-description.vue` - 20 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/empty/empty.vue` - 20 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/progress/progress.vue` - 17 diff lines: const {
- [ ] `ui/combobox/combobox-chip.vue` - 14 diff lines: const t = useTranslator();
- [ ] `ui/empty/empty-content.vue` - 14 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/dialog/dialog-footer.vue` - 13 diff lines: const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();
- [ ] `ui/progress/progress-track.vue` - 13 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/tabs/tabs-content.vue` - 13 diff lines: const {
- [ ] `ui/collapsible/collapsible.vue` - 11 diff lines: const { open } = defineProps<{ open?: boolean }>();
- [ ] `ui/empty/empty-header.vue` - 11 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/empty/empty-title.vue` - 11 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/progress/progress-indicator.vue` - 11 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/progress/progress-label.vue` - 11 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/progress/progress-value.vue` - 11 diff lines: const { class: className } = defineProps<{ class?: string }>();
- [ ] `ui/collapsible/collapsible-content.vue` - 10 diff lines: const { keepMounted = false, class: className } = defineProps<{
- [ ] `ui/empty/empty-media.vue` - 10 diff lines: icon: 'flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*=size-])]:
- [ ] `ui/sidebar/sidebar.vue` - 9 diff lines: const t = useTranslator();
- [ ] `ui/command/command-dialog.vue` - 8 diff lines: title,
- [ ] `ui/dialog/dialog-content.vue` - 7 diff lines: const t = useTranslator();
- [ ] `ui/sheet/sheet-content.vue` - 7 diff lines: const t = useTranslator();
- [ ] `ui/sidebar/index.ts` - 7 diff lines: export { default as SidebarGroupAction } from './sidebar-group-action.vue';
- [ ] `ui/toast/toast-close.vue` - 7 diff lines: const t = useTranslator();
- [ ] `ui/sidebar/sidebar-rail.vue` - 6 diff lines: const t = useTranslator();
- [ ] `ui/command/command-input.vue` - 5 diff lines: const t = useTranslator();
- [ ] `ui/breadcrumb/breadcrumb.vue` - 4 diff lines: const t = useTranslator();
- [ ] `ui/button-group/index.ts` - 4 diff lines: export { default as ButtonGroup } from './button-group.vue';
- [ ] `ui/dropdown-menu/index.ts` - 4 diff lines: export { default as DropdownMenuShortcut } from './dropdown-menu-shortcut.vue';
- [ ] `ui/input-group/input-group-button.vue` - 4 diff lines: import type { buttonVariants } from '@/components/ui/button.vue';
- [ ] `ui/input-group/input-group-input.vue` - 4 diff lines: import Input from '@/components/ui/input.vue';
- [ ] `ui/tooltip/tooltip.vue` - 4 diff lines: const { delay = 0, type } = defineProps<{ delay?: number; type?: 'label' | 'description' }>();
- [ ] `ui/alert-dialog/index.ts` - 3 diff lines: export { default as AlertDialogMedia } from './alert-dialog-media.vue';
- [ ] `ui/combobox/combobox-empty.vue` - 3 diff lines: const classes =
- [ ] `ui/sidebar/sidebar-group-label.vue` - 3 diff lines: const children: FunctionalComponent = () => slots.default?.();
- [ ] `ui/sidebar/sidebar-menu-button.vue` - 3 diff lines: const children: FunctionalComponent = () => slots.default?.();
- [ ] `ui/sidebar/sidebar-menu-sub-button.vue` - 3 diff lines: const children: FunctionalComponent = () => slots.default?.();
- [ ] `ui/toast/index.ts` - 3 diff lines: export { createToaster } from '@ui-sdk/vue/toast';
- [ ] `ui/alert-dialog/alert-dialog-action.vue` - 2 diff lines: import Button from '@/components/ui/button.vue';
- [ ] `ui/alert-dialog/alert-dialog-cancel.vue` - 2 diff lines: import Button, { type buttonVariants } from '@/components/ui/button.vue';
- [ ] `ui/button-group/button-group.vue` - 2 diff lines: const buttonGroupVariants = cva(
- [ ] `ui/calendar/calendar-day.vue` - 2 diff lines: import { buttonVariants } from '@/components/ui/button.vue';
- [ ] `ui/combobox/combobox-content.vue` - 2 diff lines: 'group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var
- [ ] `ui/combobox/combobox-input.vue` - 2 diff lines: 'h-8 w-full min-w-0 flex-1 rounded-none border-0 border-input bg-transparent px-2.5 py-1 text-base shadow-none ring-0 tr
- [ ] `ui/combobox/combobox-list.vue` - 2 diff lines: 'no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overf
- [ ] `ui/dialog/index.ts` - 2 diff lines: export { default as DialogTrigger } from './dialog-trigger.vue';
- [ ] `ui/field/field-label.vue` - 2 diff lines: import Label from '@/components/ui/label.vue';
- [ ] `ui/field/field-separator.vue` - 2 diff lines: import Separator from '@/components/ui/separator.vue';
- [ ] `ui/navigation-menu/index.ts` - 2 diff lines: export { default as NavigationMenuIndicator } from './navigation-menu-indicator.vue';
- [ ] `ui/popover/index.ts` - 2 diff lines: export { default as PopoverHeader } from './popover-header.vue';
- [ ] `ui/select/select-content.vue` - 2 diff lines: 'relative max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-
- [ ] `ui/tabs/index.ts` - 2 diff lines: export { default as TabsList } from './tabs-list.vue';
- [ ] `ui/tabs/tabs-list.vue` - 2 diff lines: const tabsListVariants = cva(
- [ ] `ui/tabs/tabs-trigger.vue` - 2 diff lines: 'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 
- [ ] `ui/toast/toast-action.vue` - 2 diff lines: import Button from '@/components/ui/button.vue';
- [ ] `ui/toggle-group/context.ts` - 2 diff lines: import type { toggleVariants } from '@/components/ui/toggle.vue';
- [ ] `ui/toggle-group/toggle-group-item.vue` - 2 diff lines: import { toggleVariants } from '@/components/ui/toggle.vue';
- [ ] `ui/alert/index.ts` - 1 diff lines: export { default as AlertAction } from './alert-action.vue';
- [ ] `ui/avatar/index.ts` - 1 diff lines: export { default as AvatarBadge } from './avatar-badge.vue';
- [ ] `ui/breadcrumb/index.ts` - 1 diff lines: export { default as BreadcrumbEllipsis } from './breadcrumb-ellipsis.vue';
- [ ] `ui/calendar/index.ts` - 1 diff lines: export { default as Calendar } from './calendar.vue';
- [ ] `ui/card/index.ts` - 1 diff lines: export { default as CardFooter } from './card-footer.vue';
- [ ] `ui/combobox/index.ts` - 1 diff lines: export { default as ComboboxSeparator } from './combobox-separator.vue';
- [ ] `ui/command/index.ts` - 1 diff lines: export { default as CommandSeparator } from './command-separator.vue';
- [ ] `ui/input-group/index.ts` - 1 diff lines: export { default as InputGroupTextarea } from './input-group-textarea.vue';
- [ ] `ui/select/index.ts` - 1 diff lines: export { default as SelectSeparator } from './select-separator.vue';
- [ ] `ui/table/index.ts` - 1 diff lines: export { default as TableCaption } from './table-caption.vue';
