<script setup lang="ts">
import { isPanelUrl, rememberedUrl, startsWords, storageOwnerKey, type Translator } from '@halogenhq/core';
import { RECORD_MODAL_VISIT, recordModalUrl } from '@halogenhq/core/record-modal';
import { router, usePage } from '@inertiajs/vue3';
import { CommandStatus, type ListFilter } from '@ui-sdk/vue/command';
import { fuzzyScore } from '@ui-sdk/vue/text-match';
import {
    ArrowDownIcon,
    ArrowUpIcon,
    CornerDownLeftIcon,
    FileTextIcon,
    HistoryIcon,
    KeyboardIcon,
    LayoutGridIcon,
    PlusIcon,
    ZapIcon,
} from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import GlobalSearchResults, { RECORD_VALUE } from '@/components/global-search-results.vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import Icon from '@/components/icon.vue';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandShortcut,
} from '@/components/ui/command';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { useGlobalSearch, type GlobalSearchState } from '@/lib/use-global-search';
import { availableKeys, pageKeyBindings, useRegisteredKeyBindings } from '@/lib/use-key-bindings';
import { recentRecordUrl, recentRecords } from '@/lib/use-recent-records';
import { useListAnnouncement } from '@/lib/use-list-announcement';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { useAuth, usePanel } from '@/lib/panel-context';

// The server already matched and ordered the global search's records. The panel's own commands match by the
// starts of their words, which letters scattered across a label don't, and a keyword counts a little less than
// the label.
const wordScore = (text: string, query: string) =>
    startsWords(text, query) ? Math.max(fuzzyScore(text, query), 0.01) : 0;
const filter: ListFilter<string> = (item, query) =>
    item.value.startsWith(RECORD_VALUE) ||
    Math.max(wordScore(item.label, query), ...(item.keywords ?? []).map((word) => wordScore(word, query) * 0.9));

function searchStatus(t: Translator, state: GlobalSearchState, count: number, others: number): string {
    switch (state) {
        case 'loading':
            return t('global_search.searching');
        case 'throttled':
            return t('global_search.throttled');
        case 'failed':
            return t('global_search.failed');
        case 'found':
            // With no command at all, the list's empty state speaks instead.
            if (count > 0) return t('controls.results', { count });
            return others > 0 ? t('global_search.empty') : '';
        case 'idle':
            return '';
    }
}

const pathnameOf = (url: string) => new URL(url, 'http://localhost').pathname;

// The ⌘K palette: what the search finds, the sidebar's pages, what a record's recent list holds, what the panel
// can create and run, and the shortcuts. The sidebar's pages arrive without the user's forbidden resources,
// which the server already left out.
const { open, onShowShortcuts } = defineProps<{
    open: boolean;
    // Runs once the palette has closed.
    onShowShortcuts: () => void;
}>();

const emit = defineEmits<{ openChange: [open: boolean] }>();

const page = usePage();
const panel = usePanel();
const auth = useAuth();
const t = useTranslator();
const announcement = useListAnnouncement();
const { isEnabled, groups, count, state, status, setQuery } = useGlobalSearch();
const bindings = useRegisteredKeyBindings();
const actions = computed(() => pageKeyBindings(bindings.value.filter((binding) => !binding.onRow)));
// The records as they were when the palette opened.
const recent = computed(() => (open ? recentRecords(storageOwnerKey({ auth: auth.value, panel: panel.value })) : []));
// What to run once the palette has closed and returned the focus, such as an action whose modal takes it next.
const pending = ref<(() => void) | null>(null);
const select = (run: () => void) => {
    pending.value = run;
    emit('openChange', false);
};
const visit = (url: string, newTab = false) =>
    select(() => {
        if (newTab) window.open(url, '_blank', 'noopener,noreferrer');
        else if (isPanelUrl(url, panel.value.path))
            router.visit(rememberedUrl({ auth: auth.value, panel: panel.value }, url));
        else window.location.assign(url);
    });
// A simple resource's list opens its create modal over itself, keeping its query, rather than loading again.
const create = (target: string) =>
    pathnameOf(target) === pathnameOf(page.url) && new URL(target, 'http://localhost').searchParams.has('create')
        ? select(() => router.visit(recordModalUrl(page.url, null), RECORD_MODAL_VISIT))
        : visit(target);
const creatable = computed(() => panel.value.creatableResources ?? []);
// The records' commands, each result's and its actions', which the status leaves out of the other commands' count.
const recordCommands = computed(() =>
    groups.value.reduce(
        (count, group) =>
            count + group.results.reduce((commands, result) => commands + 1 + (result.actions?.length ?? 0), 0),
        0,
    ),
);

// The palette opens again on an empty field, so it forgets the last search's records; and what it selected runs
// once it has closed and returned the focus.
watch(
    () => open,
    (isOpen) => {
        if (isOpen) return;
        setQuery('');
        const run = pending.value;
        pending.value = null;
        run?.();
    },
);
</script>

<template>
    <CommandDialog
        :open="open"
        :title="t('command_palette.title')"
        :description="t('command_palette.description')"
        class="command-menu sm:max-w-lg"
        @update:open="(next: boolean) => emit('openChange', next)"
    >
        <Command :filter="filter" :status="status" :announcement="announcement" @query-change="setQuery">
            <CommandInput :placeholder="t('command_palette.placeholder')" />
            <CommandStatus
                v-if="isEnabled"
                :class="
                    cn(
                        'px-3 pt-2 text-xs text-muted-foreground empty:hidden',
                        state === 'found' && count > 0 && 'sr-only',
                    )
                "
            >
                <template #default="slot">{{
                    searchStatus(t, state, count, slot.state.count - recordCommands)
                }}</template>
            </CommandStatus>
            <CommandEmpty>
                <template #default="{ state }">
                    {{ state.empty && !state.loading ? t('command_palette.empty') : null }}
                </template>
            </CommandEmpty>
            <!-- Composed commands keep this order: what a search finds before what it creates. -->
            <CommandList>
                <CommandGroup v-if="recent.length > 0" :heading="t('command_palette.recent')">
                    <CommandItem
                        v-for="record of recent"
                        :key="`${record.slug}/${record.key}`"
                        :value="`recent:${record.slug}/${record.key}`"
                        :label="record.title"
                        :keywords="[record.label]"
                        @select="visit(recentRecordUrl(panel.path, record))"
                    >
                        <HistoryIcon />
                        <span class="min-w-0 flex-1 truncate">{{ record.title }}</span>
                        <span class="w-1/3 shrink-0 truncate text-end text-xs text-muted-foreground">
                            {{ record.label }}
                        </span>
                    </CommandItem>
                </CommandGroup>
                <CommandGroup :heading="t('command_palette.navigation')">
                    <CommandItem
                        v-if="!panel.homeUrl"
                        :value="`page:${panel.path}`"
                        :label="t('pages.dashboard.title')"
                        @select="visit(panel.path)"
                    >
                        <AliasedIcon alias="dashboardNavigationItem" :fallback="LayoutGridIcon" />
                        <span class="min-w-0 flex-1 truncate">{{ t('pages.dashboard.title') }}</span>
                    </CommandItem>
                    <template v-for="group of panel.navigation ?? []" :key="group.label">
                        <CommandItem
                            v-for="item of group.items"
                            :key="item.url"
                            :value="`page:${item.url}`"
                            :label="item.label"
                            :keywords="group.label ? [group.label] : undefined"
                            @select="visit(item.url, item.openUrlInNewTab)"
                        >
                            <Icon v-if="item.icon" :name="item.icon" />
                            <FileTextIcon v-else />
                            <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                            <span
                                v-if="group.label"
                                class="w-1/3 shrink-0 truncate text-end text-xs text-muted-foreground"
                            >
                                {{ group.label }}
                            </span>
                        </CommandItem>
                    </template>
                </CommandGroup>
                <GlobalSearchResults :groups="groups" :visit="visit" />
                <CommandGroup v-if="creatable.length > 0 || actions.length > 0" :heading="t('command_palette.actions')">
                    <CommandItem
                        v-for="resource of creatable"
                        :key="resource.url"
                        :value="`create:${resource.url}`"
                        :label="t('command_palette.create', { label: resource.modelLabel })"
                        @select="create(resource.url)"
                    >
                        <PlusIcon />
                        <span class="min-w-0 flex-1 truncate">
                            {{ t('command_palette.create', { label: resource.modelLabel }) }}
                        </span>
                    </CommandItem>
                    <CommandItem
                        v-for="action of actions"
                        :key="action.id"
                        :value="`action:${action.id}`"
                        :label="action.label"
                        :shortcut="availableKeys(action.keys) || undefined"
                        :disabled="!(action.isEnabled?.() ?? true)"
                        @select="select(action.run)"
                    >
                        <ZapIcon />
                        <span class="min-w-0 flex-1 truncate">{{ action.label }}</span>
                        <CommandShortcut v-if="availableKeys(action.keys)" />
                    </CommandItem>
                </CommandGroup>
                <!-- The assistant's row waits for its slice (P8); react's palette draws it last but the help's. -->
                <CommandGroup :heading="t('command_palette.help')">
                    <CommandItem
                        value="shortcuts"
                        :label="t('shortcuts.title')"
                        shortcut="?"
                        @select="select(onShowShortcuts)"
                    >
                        <KeyboardIcon />
                        <span class="min-w-0 flex-1 truncate">{{ t('shortcuts.title') }}</span>
                        <CommandShortcut />
                    </CommandItem>
                </CommandGroup>
            </CommandList>
            <!-- The arrows and Enter as icons, since a platform's names for them are English words outside
                 Apple's, and Escape as the word on its key, which Apple's ⎋ glyph doesn't read as; a keyboard
                 user hears the list's own semantics, so the hints are for the eye alone, and a touch screen,
                 whatever its width, has none. -->
            <div
                aria-hidden="true"
                class="-mx-1 -mb-1 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-3 py-2 text-xs text-muted-foreground max-md:hidden pointer-coarse:hidden"
            >
                <span class="flex items-center gap-1.5">
                    <KbdGroup>
                        <Kbd><ArrowUpIcon /></Kbd>
                        <Kbd><ArrowDownIcon /></Kbd>
                    </KbdGroup>
                    {{ t('command_palette.keys.move') }}
                </span>
                <span class="flex items-center gap-1.5">
                    <Kbd><CornerDownLeftIcon /></Kbd>
                    {{ t('command_palette.keys.open') }}
                </span>
                <span class="flex items-center gap-1.5">
                    <Kbd>{{ t('command_palette.keys.escape') }}</Kbd>
                    {{ t('command_palette.keys.close') }}
                </span>
            </div>
        </Command>
    </CommandDialog>
</template>
