// The fixture's page props: the panel at `/admin`, in `en`, with what the ported components read. The frozen
// conformance scenes join when their machinery ports.
export const panelPage: { url: string; props: Record<string, unknown> } = {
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
    },
};
