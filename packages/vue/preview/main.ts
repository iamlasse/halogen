import '@/css/app.css';
import '@halogenhq/core/fonts.css';
import { followPage, trackVisits } from '@halogenhq/core';
import { createInertiaApp, http, router } from '@inertiajs/vue3';
import { createSSRApp, defineComponent, h, nextTick, type DefineComponent } from 'vue';
import { providePanel } from '@/lib/panel-context';
import { previewClient, type DocsPreview } from './client';
import Frame from './frame.vue';
import { scenePage } from './frame-scene';
import { panelPage } from './page';
import Progress from './progress.vue';
import { atRest } from './rest';
import Scene from './scene.vue';

/*
 * The preview harness: it draws the renderer's ported components on a fixture's props (`page.ts`), in the panel's
 * stylesheet and fonts, light or dark as `?appearance=` says. A slice walks it in a browser, headed, at narrow and wide
 * widths, before the panel's pages exist. Inertia's router owns the document's history, so it runs in an `<iframe>`
 * apart from the walker's own router.
 *
 * `?scene=forms/text-input/3` names one of upstream's frozen scenes (`conformance/previews/<region>.json`, the corpus
 * both editions are compared with), and the harness draws that instead, as the react frame draws it. Beside the scene,
 * its file holds the options that its selects load from `fields/{field}/options`, which the HTTP client answers.
 *
 * A page that embeds the frame talks to it with `postMessage`: the frame posts `{ halogenPreview: { height } }` each
 * time its content's height changes, and `{ halogenPreview: { ready: true } }` once, when the scene is at rest.
 */

const params = new URLSearchParams(location.search);
const named = params.get('scene');

function appearance(theme: string | null | undefined) {
    // A frozen scene is light unless it says dark, as the react frame is; the fixture's walks read dark by default.
    document.documentElement.classList.toggle('dark', named ? theme === 'dark' : theme !== 'light');
}

appearance(params.get('appearance'));
window.addEventListener('message', ({ source, data }: MessageEvent<Message>) => {
    if (source === window.parent && data?.halogenPreview?.appearance) appearance(data.halogenPreview.appearance);
});

type Message = { halogenPreview?: { appearance?: 'light' | 'dark' } };

const forkScenes = import.meta.glob<DocsPreview>('@conformance/previews/**/*.json', { import: 'default' });
const otherScenes = import.meta.glob<DocsPreview>('@corpus/previews/**/*.json', { import: 'default' });

// The build rewrites an alias into each file's own path, so a scene is found by the part every spelling ends with.
const inCorpus = (scenes: Record<string, () => Promise<DocsPreview>>, name: string) => {
    const key = Object.keys(scenes).find((path) => path.endsWith(`/previews/${name}.json`));
    return key ? scenes[key] : undefined;
};

// Another edition's scenes come first, since a comparison draws those; `?corpus=fork` asks for the fork's own.
const load = named
    ? params.get('corpus') === 'fork'
        ? (inCorpus(forkScenes, named) ?? inCorpus(otherScenes, named))
        : (inCorpus(otherScenes, named) ?? inCorpus(forkScenes, named))
    : undefined;
if (named && !load) throw new Error(`No docs preview is named ${named}`);
const scene = named && load ? await load() : undefined;
const framed = scene ? scenePage(scene) : undefined;
// The frame's own chrome — the root's padding, which keeps a scene off the window's edge — belongs to a framed scene
// alone. The fixture draws the panel's shell, which fills the window itself.
if (!scene) document.querySelector('#app')?.removeAttribute('style');

// The page's component takes the page's props alone, so the scene rides in through a wrapper that hands it to the frame.
const Framed = scene ? defineComponent({ name: 'FramedScene', render: () => h(Frame, { scene }) }) : undefined;

// No visit leaves the fixture: the harness has no server. (Inertia's own partial reload passes this gate but
// never reaches the wire here — the drawer's list waits for a walk against a real panel.)
router.on('before', () => false);
if (scene) http.setClient(previewClient(scene));
trackVisits();
followPage();

let markRendered = () => {};
const rendered = new Promise<void>((resolve) => (markRendered = resolve));

await createInertiaApp({
    page: {
        component: 'Preview',
        url: framed?.url ?? panelPage.url,
        // `?guest` draws the harness as a guest sees it: no user, so the avatar gives way to a "Log in" link.
        props: {
            errors: {},
            ...(framed?.props ??
                (params.has('guest') ? { ...panelPage.props, auth: { user: null } } : panelPage.props)),
        },
        version: null,
        flash: {},
        rescuedProps: [],
        rememberedState: {},
        ...(framed ? {} : { scrollProps: panelPage.scrollProps }),
    },
    // Inertia's resolver takes the component, whose SFC type misses the resolver's index signature. `/progress`
    // reads the parity board; a named scene reads the frame; everything else is the fixture.
    resolve: () =>
        (location.pathname.endsWith('/progress') ? Progress : (Framed ?? Scene)) as unknown as DefineComponent,
    setup({ el, App, props, plugin }) {
        const app = createSSRApp({ render: () => h(App, props) }).use(plugin);
        providePanel(app);
        app.mount(el);
        void nextTick(markRendered);
    },
});

if (scene) {
    new ResizeObserver(() => {
        const height = Math.ceil(document.documentElement.getBoundingClientRect().height);
        window.parent.postMessage({ halogenPreview: { height } }, '*');
    }).observe(document.documentElement);

    await rendered;
    await atRest();
    window.parent.postMessage({ halogenPreview: { ready: true } }, '*');
}
