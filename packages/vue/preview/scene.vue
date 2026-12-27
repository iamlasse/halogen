<script setup lang="ts">
import {
    registerCatalog,
    type Column,
    type EntryComponent,
    type PresentedField,
    type FilterValue,
    type SortLevel,
    type TableLayout as Layout,
    type CodeEntry,
    type ImageEntry,
    type RepeatableEntry,
    type TextEntry,
} from '@halogenhq/core';
import { ref } from 'vue';
import english from '@halogenhq/core/lang/en.json';
import filters from './filters.json';
import views from './views.json';
import '@/css/app.css';
import { h } from 'vue';
import Button from '@/components/patterns/button.vue';
import StatusBadge from '@/components/patterns/status-badge.vue';
import Toolbar from '@/components/patterns/toolbar.vue';
import DropdownMenuItem from '@/components/ui/dropdown-menu/dropdown-menu-item.vue';
import FiltersTrigger from '@/components/filters/filters-trigger.vue';
import type { FiltersProps } from '@/components/filters/table-filters.vue';
import DisplayPopover from '@/components/tables/display-popover.vue';
import EntryView from '@/components/entries/entry.vue';
import Shell from './shell.vue';

// `?nogrid` leaves the table's grid out, to tell its errors from the cells'.
const noGrid = new URLSearchParams(location.search).has('nogrid');
import type { RenderSchema } from '@/components/entries/render-schema';
import FieldValue from '@/components/entries/field-value.vue';
import Toaster from '@/components/toaster.vue';
import TextItem from '@/components/columns/text-item.vue';
import type { TextFormat } from '@/components/columns/text-format';
import ListSearch from '@/components/tables/list-search.vue';
import SavedViewsMenu from '@/components/tables/saved-views-menu.vue';
import { useTranslator } from '@/lib/i18n';

// The fixture: the panel's messages, the saved views that the menu shows and the filters that the form holds, in
// their states on the wire (`views.json`, `filters.json`). The frozen conformance scenes and the docs' frame join
// when their machinery ports.
const catalogUrl = '/admin/lang/en.js';
registerCatalog(catalogUrl, english);

const layout: Layout = {
    density: 'compact',
    columnOrder: [],
    pinned: [],
    columnVisibility: {},
    columnSizing: {},
};

const columns = [
    { component: 'TextColumn', name: 'title', label: 'Title', sortable: true, toggleable: false },
    { component: 'TextColumn', name: 'author', label: 'Author', sortable: true, toggleable: true },
    { component: 'TextColumn', name: 'status', label: 'Status', sortable: true, toggleable: true },
    { component: 'TextColumn', name: 'created', label: 'Created', sortable: false, toggleable: true },
] as unknown as Column[];

const sort = ref<SortLevel[]>([{ name: 'title', descending: false }]);
const tableLayout = ref<Layout>(layout);

const wireTable = {
    filtersFormSchema: undefined,
    filtersFormMaxHeight: undefined,
    ...filters.table,
} as unknown as FiltersProps['table'];
// The JSON-less half of the fixture widens, so the wire's literals come back by the cast.
const displayTable = {
    columns,
    groups: [{ name: 'status', label: 'Status' }],
    density: 'compact',
} as unknown as import('@halogenhq/core').Table;

const values = ref<Record<string, FilterValue>>({ status: 'published' });
const apply = (next: Record<string, FilterValue>) => (values.value = next);
const reset = () => (values.value = {});

const shownValues: { label: string; format: TextFormat; item: unknown }[] = [
    {
        label: 'status',
        format: {
            badge: true,
            colors: [
                { value: 'draft', color: 'gray' },
                { value: 'sent', color: 'success' },
            ],
        } as TextFormat,
        item: 'sent',
    },
    { label: 'published', format: { format: 'date' } as TextFormat, item: '2026-12-24T10:00:00Z' },
    { label: 'views', format: { numeric: { notation: 'standard' } } as TextFormat, item: 1231 },
];

// The infolist's own renderer, in miniature: it draws each item's children with its values. The real one comes with
// the infolist's slice.
const renderSchema: RenderSchema = (components, _columns, states) =>
    h(
        'div',
        { class: 'grid gap-3' },
        components.map((child) => {
            const entry = child as EntryComponent;
            return h(EntryView, {
                component: entry,
                value: states.values[entry.name],
                url: states.urls[entry.name],
            });
        }),
    );

const crew = {
    component: 'RepeatableEntry',
    name: 'crew',
    label: 'Crew',
    children: [
        { component: 'TextEntry', name: 'name', label: 'Name' },
        { component: 'TextEntry', name: 'role', label: 'Role' },
    ],
    table: [{ label: 'Name' }, { label: 'Role' }],
    placeholder: 'Nobody yet',
};

const search = ref('');
const t = useTranslator();

// The entries of a View page's text path: the shapes a TextEntry takes, with the copy button, the icon and the
// placeholder of an empty value.
const entries: { label: string; component: EntryComponent; value: unknown; url?: string }[] = [
    {
        label: 'Name',
        // shortcut: no icon in the harness — a name that no response carried loads in the browser, which needs the
        // panel's resolver; the entry's icon slot is icon.vue's, which the slices before this one carried.
        component: { component: 'TextEntry', name: 'name', label: 'Name', copyable: true } as TextEntry,
        value: 'Lasse Larsen',
    },
    {
        label: 'Tags',
        component: { component: 'TextEntry', name: 'tags', label: 'Tags', badge: true } as TextEntry,
        value: ['draft', 'sent', 'review'],
    },
    {
        label: 'Steps',
        component: {
            component: 'TextEntry',
            name: 'steps',
            label: 'Steps',
            list: true,
            limitList: 2,
            expandableLimitedList: true,
        } as TextEntry,
        value: ['Draft the post', 'Review it', 'Publish it', 'Announce it'],
    },
    {
        label: 'Created',
        component: {
            component: 'TextEntry',
            name: 'created',
            label: 'Created',
            format: 'dateTime',
            dateTooltip: 'dateTime',
        } as TextEntry,
        value: '2026-12-24T10:00:00Z',
    },
    {
        label: 'Empty',
        component: { component: 'TextEntry', name: 'empty', label: 'Empty', placeholder: 'Nothing yet' } as TextEntry,
        value: null,
    },
    {
        label: 'Kind',
        component: {
            component: 'IconEntry',
            name: 'kind',
            label: 'Kind',
            boolean: true,
            trueIcon: 'circle-check',
            falseIcon: 'circle-x',
        } as TextEntry,
        value: true,
    },
    {
        label: 'State',
        component: {
            component: 'IconEntry',
            name: 'state',
            label: 'State',
            icons: [{ value: 'draft', icon: 'pencil' }],
            labels: [{ value: 'draft', label: 'Drafting' }],
        } as TextEntry,
        value: 'draft',
    },
    {
        label: 'Avatar',
        component: { component: 'ImageEntry', name: 'avatar', label: 'Avatar', circular: true, size: 32 } as ImageEntry,
        value: 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27%3E%3Crect width=%2732%27 height=%2732%27 fill=%27%237c3aed%27/%3E%3C/svg%3E',
    },
    {
        label: 'Pages',
        component: {
            component: 'ImageEntry',
            name: 'pages',
            label: 'Pages',
            stacked: true,
            size: 32,
            limit: 2,
        } as ImageEntry,
        value: [
            'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27%3E%3Crect width=%2732%27 height=%2732%27 fill=%27%237c3aed%27/%3E%3C/svg%3E',
            'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27%3E%3Crect width=%2732%27 height=%2732%27 fill=%27%23059669%27/%3E%3C/svg%3E',
            'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27%3E%3Crect width=%2732%27 height=%2732%27 fill=%27%237c3aed%27/%3E%3C/svg%3E',
        ],
    },
    {
        label: 'Config',
        component: { component: 'CodeEntry', name: 'config', label: 'Config', language: 'json' } as CodeEntry,
        value: { region: 'fra', replicas: 3 },
    },
    {
        label: 'Crew',
        component: crew as TextEntry,
        value: [
            { urls: {}, values: { name: 'Ada Lovelace', role: 'Lead' } },
            { urls: {}, values: { name: 'Grace Hopper', role: 'Ops' } },
        ],
    },
    {
        label: 'Reviewers',
        component: {
            component: 'RepeatableEntry',
            name: 'reviewers',
            label: 'Reviewers',
            children: [
                { component: 'TextEntry', name: 'name', label: 'Name' },
                { component: 'TextEntry', name: 'role', label: 'Role' },
            ],
            grid: { md: 2 },
            placeholder: 'Nobody yet',
        } as TextEntry,
        value: [
            { urls: {}, values: { name: 'Ada Lovelace', role: 'Review' } },
            { urls: {}, values: { name: 'Grace Hopper', role: 'Review' } },
        ],
    },
    {
        label: 'Color',
        component: {
            component: 'ColorEntry',
            name: 'color',
            label: 'Color',
            wrap: true,
            copyable: true,
        } as TextEntry,
        value: ['#7c3aed', '#059669'],
    },
    {
        label: 'Meta',
        component: {
            component: 'KeyValueEntry',
            name: 'meta',
            label: 'Meta',
            keyLabel: 'Field',
            valueLabel: 'Reading',
        } as TextEntry,
        value: { Env: 'production', Replicas: 3, Note: null },
    },
    {
        label: 'Site',
        component: {
            component: 'TextEntry',
            name: 'site',
            label: 'Site',
            tooltip: 'Opens the record’s website',
        } as TextEntry,
        value: 'halogen.dev',
        url: 'https://halogen.dev',
    },
] as { label: string; component: EntryComponent; value: unknown; url?: string }[];

// The View page's field values: a read-only text box, the empty dash, a select's options named, the tag badges, and a
// timestamp.
const fields: { component: PresentedField; value: unknown }[] = [
    {
        component: { component: 'TextInput', name: 'title', label: 'Title', inlineLabel: true },
        value: 'Quarterly report',
    },
    { component: { component: 'Textarea', name: 'body', label: 'Body' }, value: null },
    {
        component: {
            component: 'Select',
            name: 'status',
            label: 'Status',
            options: [
                { value: '1', label: 'Draft' },
                { value: '2', label: 'Sent' },
            ],
        },
        value: '2',
    },
    { component: { component: 'TagsInput', name: 'tags', label: 'Tags' }, value: ['alpha', 'beta'] },
    { component: { component: 'DateTimePicker', name: 'when', label: 'When' }, value: '2026-12-24T10:00:00Z' },
] as { component: PresentedField; value: unknown }[];

// The badges that a status column shows, one per tone, and the row's actions, which fold into the kebab as the row
// runs out of room.
const badges: { label: string; color: 'gray' | 'info' | 'success' | 'warning' | 'danger' }[] = [
    { label: 'Draft', color: 'gray' },
    { label: 'Scheduled', color: 'info' },
    { label: 'Sent', color: 'success' },
    { label: 'Failed', color: 'danger' },
];
const rowActions = ['Edit', 'Duplicate', 'View', 'Archive'];
const runFake = (name: string) => console.log(`row action: ${name}`);

// The View page's infolist: a card section, a fieldset, a flex row with an aside, a lazy section (which the fixture
// has already loaded, so its entries draw), and a tab set. The renderer's own renderSchema draws the repeatable's
// items, so the fixture passes the renderer's own instead of the miniature one.
import InfolistRenderer from '@/components/infolist-renderer.vue';
import type { Infolist } from '@halogenhq/core';

const text = (name: string, label: string, extra: object = {}) =>
    ({ component: 'TextEntry', name, label, ...extra }) as unknown as EntryComponent;

const infolistRecord = {
    name: 'Lasse Larsen',
    status: 'sent',
    created: '2026-12-24T10:00:00Z',
    region: 'fra',
    replicas: 3,
    summary: 'The quarterly report went out to every subscriber on the list.',
    notes: 'Filed with the December batch',
    crew: [
        { urls: {}, values: { name: 'Ada Lovelace', role: 'Lead' } },
        { urls: {}, values: { name: 'Grace Hopper', role: 'Ops' } },
    ],
    two_factor: true,
    recovery_codes_left: 8,
    environment: 'production',
    deploy_hook: 'https://hooks.halogen.dev/deploy/1',
} as Record<string, unknown>;

const infolist = {
    columns: { md: 2 },
    components: [
        {
            component: 'Section',
            heading: 'Profile',
            description: 'Who the record belongs to',
            children: [
                text('name', 'Name', { copyable: true }),
                text('status', 'Status', { badge: true }),
                {
                    component: 'RepeatableEntry',
                    name: 'crew',
                    label: 'Crew',
                    children: [
                        { component: 'TextEntry', name: 'name', label: 'Name' },
                        { component: 'TextEntry', name: 'role', label: 'Role' },
                    ],
                    grid: { md: 2 },
                    placeholder: 'Nobody yet',
                } as unknown as EntryComponent,
            ],
        },
        {
            component: 'Fieldset',
            label: 'Server',
            columns: { md: 2 },
            children: [text('region', 'Region'), text('replicas', 'Replicas', { format: 'number' })],
        },
        {
            component: 'Flex',
            from: 'lg',
            children: [text('summary', 'Summary'), { ...text('notes', 'Notes'), grow: false }],
        },
        {
            component: 'Section',
            heading: 'Security',
            collapsible: true,
            persistCollapsed: true,
            lazy: 'security',
            children: [
                text('two_factor', 'Two factor', { boolean: true }),
                text('recovery_codes_left', 'Recovery codes left'),
            ],
        },
        {
            component: 'Tabs',
            activeTab: 'details',
            children: [
                {
                    component: 'Tab',
                    key: 'details',
                    label: 'Details',
                    children: [text('created', 'Created', { format: 'dateTime' })],
                },
                {
                    component: 'Tab',
                    key: 'meta',
                    label: 'Meta',
                    badge: '2',
                    badgeColor: 'info',
                    children: [
                        text('environment', 'Environment'),
                        text('deploy_hook', 'Deploy hook', { copyable: true }),
                    ],
                },
            ],
        },
    ],
} as unknown as Infolist;

const entryUrls = { deploy_hook: 'https://hooks.halogen.dev/deploy/1' };
// The lazy section's states, as the page's partial reload would have brought them.
const lazyEntries = {
    security: { values: { two_factor: true, recovery_codes_left: 8 }, urls: {} },
};

// The View page's pieces that run on the record: the deploy hook's suffix action, and the Security section's header
// action. A visit leaves the fixture never, so their triggers draw and spin where a page would run them.
const infolistWithActions = structuredClone(infolist) as typeof infolist;
const metaSection = infolistWithActions.components.find(
    (component) => (component as { heading?: string }).heading === 'Security',
) as {
    headerActions?: unknown[];
};
metaSection.headerActions = [
    { action: { name: 'rotate', label: 'Rotate keys' }, state: { url: '/admin/posts/1/rotate' } },
];
const tabs = infolistWithActions.components.find(
    (component) => (component as { component?: string }).component === 'Tabs',
) as {
    children?: { key?: string; children?: { name?: string; suffixAction?: unknown }[] }[];
};
const hookEntry = tabs.children
    ?.find((tab) => tab.key === 'meta')
    ?.children?.find((child) => child.name === 'deploy_hook');
hookEntry!.suffixAction = { action: { name: 'ping', label: 'Ping' }, state: { url: '/admin/posts/1/ping' } };

// The modal's fixture: the same record's view, which the `record-view` endpoint would answer.
import RecordViewModal from '@/components/actions/record-view-modal.vue';
import type { RecordView, Resource } from '@halogenhq/core';

const fixtureResource = {
    slug: 'posts',
    modelLabel: 'Post',
    recordRouteKeyName: 'id',
    infolist: infolistWithActions,
} as unknown as Resource;
const fixtureView = {
    resource: fixtureResource,
    record: { id: 1, ...infolistRecord },
    entryUrls,
    lazyEntries,
} as unknown as RecordView;
const viewOpen = ref(false);

// The submit button's pending state, which holds the form's button while the save runs.
const submitPending = ref(false);
const save = async () => {
    submitPending.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    submitPending.value = false;
};

// The record's neighbours in the list that led here, which the page's URL names; the walk opens `?list=/admin/posts`.
import RecordNavigation from '@/components/record-navigation.vue';
import RecordChangedBanner from '@/components/record-changed-banner.vue';
import SubNavigation from '@/components/sub-navigation.vue';
import LeavePrompt from '@/components/leave-prompt.vue';
import DirtyForm from './dirty-form.vue';
import ActivityTimeline from '@/components/activity-timeline.vue';
import AuthLayout from '@/layouts/auth-layout.vue';
import AccountDeletion from '@/components/account-deletion.vue';
import PartBoundary from '@/components/part-boundary.vue';
import PageFailed from '@/components/page-failed.vue';
import Suspense from '@/components/suspense.vue';
import SubmitButton from '@/components/submit-button.vue';
import FailingPart from './failing-part.vue';
import SlowPart from './slow-part.vue';
import FormControls from './form-controls.vue';
import LoginPage from './login-page.vue';
import AuthPages from './auth-pages.vue';
import MultiFactor from './multi-factor.vue';
import P4Surfaces from './p4-surfaces.vue';
import TableCells from './table-cells.vue';
import RowActions from './row-actions.vue';
import TableGrid from './table-grid.vue';
import DataTableFixture from './data-table.vue';
import HeaderActions from './header-actions.vue';
import ViewPopover from './view-popover.vue';
</script>

<template>
    <Shell>
        <div data-halogen-scene="" class="flex min-h-control min-w-0 items-center gap-2">
            <SavedViewsMenu
                :views="views"
                :shown="undefined"
                url="/admin/posts?filter[status]=published"
                base="/admin/posts"
                :layout="layout"
            />
            <ListSearch
                :value="search"
                :placeholder="t('table.search')"
                has-shortcut
                @update:value="(value) => (search = value)"
                @clear="search = ''"
            />
            <FiltersTrigger
                :table="wireTable"
                layout="dropdown"
                :values="values"
                :labels="{}"
                options-url="/admin/posts"
                :sheet="false"
                @apply="apply"
                @reset="reset"
            />
            <DisplayPopover
                :table="displayTable"
                :columns="columns"
                :sort="sort"
                :group="null"
                :sheet="false"
                :column-manager="{
                    layout: tableLayout,
                    measure: () => undefined,
                    onChange: (next) => (tableLayout = next),
                }"
                @sort="
                    (next) => (sort = next ? [{ name: next.replace(/^-/, ''), descending: next.startsWith('-') }] : [])
                "
                @group="(next) => (sort = next ? [next] : [])"
            />
            <span class="text-sm text-muted-foreground" data-halogen-results>{{
                t('controls.results', { count: 12 })
            }}</span>
        </div>
        <div data-halogen-text-items="" class="mt-2 flex items-center gap-3">
            <TextItem v-for="shown in shownValues" :key="shown.label" :format="shown.format" :item="shown.item" last />
        </div>
        <div data-halogen-entries="" class="mt-4 grid w-96 gap-4">
            <EntryView
                v-for="entry in entries"
                :key="entry.label"
                :component="entry.component"
                :value="entry.value"
                :url="entry.url"
                :render-schema="renderSchema"
            />
        </div>
        <div data-halogen-fields="" class="mt-4 grid w-96 gap-4">
            <FieldValue
                v-for="field in fields"
                :key="field.component.name"
                :component="field.component"
                :value="field.value"
            />
        </div>
        <!-- The host mounts the panel's `Toaster`; the harness draws it, so a copy's confirmation shows. -->
        <Toaster />
        <!-- The View page's infolist among the page's cards: its sections draw as cards, and the repeatable draws
             its items with the renderer's own renderSchema. -->
        <div data-halogen-infolist="" class="mt-4 max-w-3xl">
            <InfolistRenderer
                :infolist="infolistWithActions"
                :record="infolistRecord"
                :entry-urls="entryUrls"
                :lazy-entries="lazyEntries"
                fills-page
            />
        </div>
        <!-- The record's view modal over the same infolist, which the `record-view` endpoint would answer: the
             fixture holds its states already. -->
        <div class="mt-2">
            <Button variant="outline" size="sm" @click="viewOpen = true">Open view modal</Button>
        </div>
        <RecordViewModal
            :view="viewOpen ? fixtureView : undefined"
            :open="viewOpen"
            :on-closed="() => undefined"
            @update:open="(next) => (viewOpen = next)"
        />
        <!-- The record's neighbours in the list that led here, which end the header's actions. -->
        <div data-halogen-navigation="" class="mt-2 flex max-w-3xl items-center">
            <RecordNavigation :resource="fixtureResource" page="view" />
        </div>
        <!-- The standalone trio: the changed record's banners, the page's sub-navigation, and the leaving prompt
             over the stand-in form. -->
        <div data-halogen-banners="" class="mt-4 flex max-w-3xl flex-col gap-2">
            <RecordChangedBanner
                :change="{ deleted: false, by: { name: 'Ada Lovelace' } } as never"
                :conflicts="2"
                @review="() => undefined"
            />
            <RecordChangedBanner :change="{ deleted: true, by: { name: 'Grace Hopper' } } as never" :conflicts="0" />
            <RecordChangedBanner :change="{ deleted: false, by: { name: 'Ada Lovelace' } } as never" :conflicts="0" />
        </div>
        <div data-halogen-sub-nav="" class="mt-4 max-w-3xl">
            <SubNavigation
                :items="
                    [
                        { label: 'Overview', url: '/admin/posts/overview', isActive: true },
                        { label: 'Comments', url: '/admin/posts/comments', icon: 'message-circle' },
                        { label: 'Meta', url: '/admin/posts/meta' },
                    ] as never
                "
            >
                <div class="rounded-lg border p-4 text-sm text-muted-foreground">The page's body.</div>
            </SubNavigation>
        </div>
        <div data-halogen-leave="" class="mt-4 max-w-3xl">
            <DirtyForm />
        </div>
        <LeavePrompt />
        <!-- The record's activity timeline, which the View page holds under its sections. -->
        <div data-halogen-activity="" class="mt-4 max-w-3xl">
            <ActivityTimeline url="/admin/activity" />
        </div>
        <!-- The auth card, with the profile's deletion section in it, and the verification prompt's own actions. -->
        <div data-halogen-auth="" class="mt-4 max-w-xl">
            <AuthLayout
                title="Delete account"
                description="Delete your account for good. It logs you out everywhere, and your access tokens and passkeys stop working."
            >
                <AccountDeletion :state="{ url: '/admin/profile', denial: undefined }" />
            </AuthLayout>
        </div>
        <!-- The login page: the plain form the server drew, which the page takes over as the bundle arrives. -->
        <div data-halogen-login="" class="mt-4 max-w-3xl">
            <LoginPage />
        </div>
        <!-- The auth card's other small forms: a sign-up, the request for a reset link, and the reset, whole and
             expired. -->
        <div class="mt-4 max-w-5xl">
            <AuthPages />
        </div>
        <!-- The profile's second factors, the page that requires one, and the login's second step by a code and by a
             passkey. -->
        <div class="mt-4 max-w-5xl">
            <MultiFactor />
        </div>
        <!-- The corpus's text-column scenes, cell by cell, as the table's rows will draw them. -->
        <section data-halogen-page="table-cells" class="mt-4">
            <TableCells />
        </section>
        <!-- P4's surfaces: the bell and its drawer, the palette, the network banner's place, the queued runs. -->
        <section data-halogen-page="p4-surfaces" class="mt-4 max-w-5xl">
            <P4Surfaces />
        </section>
        <!-- A list's row actions: the corpus's own, and the shapes it holds no scene of. -->
        <section data-halogen-page="row-actions" class="mt-4">
            <RowActions />
        </section>
        <!-- The list's table over the corpus's scenes: headings, rows, groups, summaries. -->
        <section v-if="!noGrid" data-halogen-page="table-grid" class="mt-4">
            <TableGrid />
        </section>
        <!-- The table's own root over the corpus's scenes: the session answers to a stand-in for the server. -->
        <section data-halogen-page="data-table" class="mt-4">
            <DataTableFixture />
        </section>
        <!-- A page header's actions: a record page's, a resource page's, and a page's own. -->
        <section data-halogen-page="header-actions" class="mt-4">
            <HeaderActions />
        </section>
        <!-- The list's View button, the column manager and the saved views' menu. -->
        <section data-halogen-page="view-popover" class="mt-4">
            <ViewPopover />
        </section>
        <!-- The failure surfaces: a part whose code didn't load says so in its place, a slow part holds the
             boundary's fallback, and a page whose content threw says so in the empty state. -->
        <div data-halogen-failures="" class="mt-4 flex max-w-3xl flex-col gap-3">
            <PartBoundary>
                <FailingPart />
            </PartBoundary>
            <Suspense>
                <SlowPart />
                <template #fallback>
                    <span class="text-sm text-muted-foreground">The slow part loads…</span>
                </template>
            </Suspense>
            <PageFailed @retry="() => undefined" />
            <form class="flex items-center gap-2" @submit.prevent="save">
                <SubmitButton :pending="submitPending">Save</SubmitButton>
            </form>
        </div>
        <!-- The form slice's controls on an edit form's store: each control follows its own field of the fixture's
             store, as the renderer wires it. -->
        <div data-halogen-form-controls="" class="mt-4 max-w-xl">
            <FormControls />
        </div>
        <div data-halogen-badges="" class="mt-2 flex items-center gap-2">
            <StatusBadge v-for="badge in badges" :key="badge.label" :color="badge.color">
                {{ badge.label }}
            </StatusBadge>
        </div>
        <div data-halogen-row="" class="mt-2 flex max-w-96 items-center">
            <Toolbar
                :items="
                    rowActions.map((name) => ({
                        key: name,
                        control: () =>
                            h(Button, { variant: 'outline', size: 'sm', onClick: () => runFake(name) }, () => name),
                        menuItem: () => h(DropdownMenuItem, { onSelect: () => runFake(name) }, () => name),
                    }))
                "
                :menu-end="
                    () =>
                        h(
                            DropdownMenuItem,
                            { variant: 'destructive', onSelect: () => runFake('Delete') },
                            () => 'Delete',
                        )
                "
            />
        </div>
    </Shell>
</template>
