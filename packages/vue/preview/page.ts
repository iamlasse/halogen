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
            brandName: 'The Forge',
            loginField: 'email',
            navigation: [],
            sidebar: {},
            unsavedChangesAlerts: true,
        },
        auth: { user: null },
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
