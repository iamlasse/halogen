// The fixture's page props: the panel at `/admin`, in `en`, with what the ported components read. The frozen
// conformance scenes join when their machinery ports.
import type { ScrollProp } from '@inertiajs/core';

export const panelPage: { url: string; props: Record<string, unknown>; scrollProps?: Record<string, ScrollProp> } = {
    // The record's page, opened from the posts list, whose query the navigation's neighbours follow.
    url: '/admin?list=/admin/posts',
    props: {
        panel: {
            path: '/admin',
            locale: 'en',
            catalogUrl: '/admin/lang/en.js',
            formattingLocale: 'en',
            timezone: 'UTC',
            // The row actions' render hooks, which the fixture's host component draws beside every actions cell.
            renderHooks: [
                {
                    component: 'fixture-row-actions-badge',
                    hook: 'tableRecordActionsBefore',
                    pages: ['Preview'],
                    props: { when: 'before' },
                },
                {
                    component: 'fixture-row-actions-badge',
                    hook: 'tableRecordActionsAfter',
                    pages: ['Preview'],
                    props: { when: 'after' },
                },
            ],
            brandName: 'The Forge',
            loginField: 'email',
            loginUrl: '/admin/login',
            navigation: [
                {
                    label: 'Shop',
                    items: [
                        { label: 'Products', url: '/admin/products', icon: 'package' },
                        { label: 'Customers', url: '/admin/users', icon: null },
                    ],
                },
            ],
            sidebar: {},
            unsavedChangesAlerts: true,
            // P4's surfaces read these: the bell and its drawer, the palette, the queued runs' progress.
            databaseNotifications: { position: 'topbar', pollingInterval: null },
            globalSearch: { debounce: 0 },
            // The topbar's avatar opens the user's menu, as the demo's does.
            userMenu: {
                position: 'topbar',
                groups: [
                    [
                        { label: 'Profile', url: '/admin/profile', icon: 'user' },
                        { label: 'API tokens', url: '/admin/user-api-tokens' },
                    ],
                    [{ label: 'Documentation', url: 'https://halogenhq.dev/docs', openUrlInNewTab: true }],
                    [{ label: 'Delete account', url: '/admin/profile/delete', color: 'danger' }],
                ],
            },
        },
        // The bell's count and list, and the queued runs the progress banner shows.
        unreadDatabaseNotificationsCount: 3,
        databaseNotifications: {
            data: [
                {
                    id: 'notif-1',
                    readAt: null,
                    createdAt: new Date(Date.now() - 1800_000).toISOString(),
                    notification: {
                        title: 'Export finished',
                        body: 'The products export is ready to download.',
                        status: 'success',
                        icon: null,
                        iconColor: null,
                        actions: [{ name: 'download', label: 'Download', url: '/admin/exports/1/download' }],
                    },
                },
                {
                    id: 'notif-2',
                    readAt: new Date(Date.now() - 86_400_000).toISOString(),
                    createdAt: new Date(Date.now() - 90_000_000).toISOString(),
                    notification: {
                        title: 'Import failed',
                        body: 'Two rows of the customers import were refused.',
                        status: 'danger',
                        icon: null,
                        iconColor: null,
                        actions: [{ name: 'retry', label: 'Retry import', url: '/admin/imports/9/retry' }],
                    },
                },
            ],
        },
        queuedRuns: [
            {
                id: 'run-1',
                label: 'Export products',
                records: 1240,
                progress: 62,
                isFinished: false,
                isCancelled: false,
                cancelUrl: '/admin/queued-runs/run-1/cancel',
            },
            {
                id: 'run-2',
                label: 'Import customers',
                records: 88,
                progress: 100,
                isFinished: true,
                isCancelled: false,
            },
        ],
        // The demo's signed-in user; `?guest` in the harness's address shows the guest's "Log in" instead.
        auth: { user: { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', avatarUrl: null } },
        // The record's neighbours in the list that led to the page, which the navigation draws.
        recordNavigation: { previous: '1', next: '3', position: 2, total: 12 },
        subNavigationBadges: { '/admin/posts/comments': { label: '3', color: 'info', tooltip: '3 waiting' } },
        activity: {
            data: [
                {
                    id: '01HX',
                    event: 'updated',
                    kind: 'updated',
                    label: 'updated the post',
                    createdAt: new Date(Date.now() - 3600_000).toISOString(),
                    actor: { name: 'Ada Lovelace' },
                    changes: [
                        { field: 'status', label: 'Status', component: null, old: 'draft', new: 'sent' },
                        {
                            field: 'body',
                            label: 'Body',
                            component: { component: 'Textarea', name: 'body', label: 'Body' },
                            old: 'The first draft.',
                            new: 'A much longer body that the timeline keeps behind its toggle, since the text runs past the hundred and twenty characters a value may hold before it hides.',
                        },
                        { field: 'secret', label: 'Secret', component: null, old: null, new: null, masked: true },
                    ],
                },
                {
                    id: '01HY',
                    event: 'action',
                    kind: 'bulkAction',
                    label: 'published posts',
                    batchSize: 4,
                    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
                    origin: { kind: 'mcp', client: 'Claude' },
                    changes: [],
                },
            ],
        },
    },

    // The scroll metadata that Inertia's InfiniteScroll reads for the activity's pages, which a real response
    // carries; the fixture holds one page and none before or after it.
    scrollProps: {
        activity: { previousPage: null, nextPage: null, currentPage: 1, pageName: 'activity_page', reset: false },
    },
};
