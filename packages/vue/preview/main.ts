import '@/css/app.css';
import '@halogenhq/core/fonts.css';
import { followPage, trackVisits } from '@halogenhq/core';
import { createInertiaApp, router } from '@inertiajs/vue3';
import { createSSRApp, h, type DefineComponent } from 'vue';
import { providePanel } from '@/lib/panel-context';
import Progress from './progress.vue';
import Scene from './scene.vue';
import { panelPage } from './page';

/*
 * The preview harness: it draws the renderer's ported components on a fixture's props (`page.ts`), in the panel's
 * stylesheet and fonts, light or dark as `?appearance=` says. A slice walks it in a browser, headed, at narrow and wide
 * widths, before the panel's pages exist. Inertia's router owns the document's history, so it runs in an `<iframe>`
 * apart from the walker's own router.
 */

function appearance(theme: string | null | undefined) {
    document.documentElement.classList.toggle('dark', theme !== 'light');
}

// Dark is the demo admin's default, and the walk screenshots read like it; `?appearance=light` goes light.
appearance(new URLSearchParams(location.search).get('appearance'));

// No visit leaves the fixture: the harness has no server.
router.on('before', () => false);
trackVisits();
followPage();

await createInertiaApp({
    page: {
        component: 'Preview',
        url: panelPage.url,
        props: { errors: {}, ...panelPage.props },
        version: null,
        flash: {},
        rescuedProps: [],
        rememberedState: {},
        scrollProps: panelPage.scrollProps,
    },
    // Inertia's resolver takes the component, whose SFC type misses the resolver's index signature. `/progress`
    // reads the parity board; everything else is the fixture.
    resolve: () => (location.pathname.endsWith('/progress') ? Progress : Scene) as unknown as DefineComponent,
    setup({ el, App, props, plugin }) {
        const app = createSSRApp({ render: () => h(App, props) }).use(plugin);
        providePanel(app);
        app.mount(el);
    },
});
