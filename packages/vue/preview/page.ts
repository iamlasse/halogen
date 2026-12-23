// The fixture's page props: the panel at `/admin`, in `en`, with what the ported components read. The frozen
// conformance scenes join when their machinery ports.
export const panelPage: { url: string; props: Record<string, unknown> } = {
    url: '/admin',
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
        },
        auth: { user: null },
    },
};
