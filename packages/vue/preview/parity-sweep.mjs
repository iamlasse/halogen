// The parity sweep: the fork's vue renderer against the fork's react renderer, scene for scene, node by node —
// as a repeatable script, so it runs after every major slice instead of only by hand. It drives two frames over
// the SAME corpus (the fork's `conformance/previews`), profiles every element under `body` on each, normalises
// the UI SDK's own edition differences away, and reports per scene: SAME, KNOWN (an explained difference), or
// DIFF. Any DIFF exits non-zero, so a slice's gate can call it.
//
//   Start the two frames, from the REPO ROOT — against a PINNED tree, never the live shared checkout: a
//   teammate's in-flight edits hot-reload into the frames and draw error overlays mid-run, and a dev server
//   left over from an earlier session serves a poisoned module graph. A throwaway worktree at the tip with
//   node_modules linked in is the honest subject:
//     git worktree add /tmp/halogen-parity-sweep <tip> && ln -s <repo>/node_modules /tmp/halogen-parity-sweep/node_modules
//     (cd /tmp/halogen-parity-sweep/packages/vue && npx vite --config vite.preview.config.ts --port 8137)
//     (cd /tmp/halogen-parity-sweep/packages/react && npx vite --config vite.preview.config.ts --port 8138)
//   Then, from packages/vue of your checkout:
//     node preview/parity-sweep.mjs --vue-url http://localhost:8137 --react-url http://localhost:8138
//     node preview/parity-sweep.mjs --only forms/text-input …      # a region or a scene substring
//     node preview/parity-sweep.mjs --no-warm …                    # servers already warm
//
// The reference record, reproduced from the manual session at tip 78fb736b9d: 182 scenes, 176 SAME, 6 KNOWN,
// 0 DIFF. The scene universe is every file under `forms` and `infolists`, plus `layouts` files that hold a form;
// a scene whose components the vue renderer cannot draw for real yet is skipped and reported, with the components
// that skipped it.

import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..');
const args = process.argv.slice(2);
const option = (name, fallback) => {
    const at = args.indexOf(`--${name}`);
    return at >= 0 && args[at + 1] ? args[at + 1] : fallback;
};
const corpus = path.resolve(option('corpus', path.join(repo, 'conformance', 'previews')));
const VUE_URL = option('vue-url', process.env.SWEEP_VUE_URL ?? 'http://localhost:8130');
const REACT_URL = option('react-url', process.env.SWEEP_REACT_URL ?? 'http://localhost:8135');
const OUT = option('out', '/tmp/parity-results.json');
const ONLY = option('only', null);
const NO_WARM = args.includes('--no-warm');
// The drift run: the same driver compares any two frames over any corpus, so the labels follow it.
const REACT_LABEL = option('react-label', 'react');
const VUE_LABEL = option('vue-label', 'vue');
const ALL_REGIONS = args.includes('--all-regions');
const NO_SKIP = args.includes('--no-skip');
const MAX_DIFF_LINES = Number(option('max-diff-lines', 8));
const STABLE_POLLS = 3;
const POLL_MS = 300;
const LOAD_TIMEOUT_MS = 20_000;

// ── The scene universe ────────────────────────────────────────────────────────────────────────────────────────

// What the vue renderer cannot draw for real yet, so a scene holding any of these compares a drawing against a
// placeholder (or nothing) and is skipped instead. Names are the scenes' `component` values.
const SKIP = [
    // Drawn as an `UnknownComponent` placeholder (form-items).
    ['TreeSelect', 'unknown placeholder until its slice'],
    ['RichEditor', 'unknown placeholder until its slice'],
    ['MarkdownEditor', 'unknown placeholder until its slice'],
    ['CodeEditor', 'unknown placeholder until its slice'],
    ['Repeater', 'list placeholder until its slice'],
    ['Builder', 'list placeholder until its slice'],
    // Stacked without chrome, so the chrome above the fields would differ (a disclosed trim).
    ['Tabs', 'tab chrome waits for its slice'],
    ['Wizard', 'wizard chrome waits for its slice'],
    // Content components, which vue draws nothing for yet.
    ['Callout', 'content components wait for their slice'],
    ['Actions', 'content components wait for their slice'],
    ['EmptyState', 'content components wait for their slice'],
    ['Text', 'content components wait for their slice'],
    ['Icon', 'content components wait for their slice'],
    ['Image', 'content components wait for their slice'],
    ['UnorderedList', 'content components wait for their slice'],
    ['AiAccess', 'content components wait for their slice'],
];
const SKIP_REASONS = new Map(SKIP);

const walkJson = (root, out = []) => {
    for (const entry of readdirSync(root)) {
        const full = path.join(root, entry);
        if (statSync(full).isDirectory()) walkJson(full, out);
        else if (entry.endsWith('.json')) out.push(full);
    }
    return out;
};

// Scenes are named by their path under `previews`, without the extension: `forms/text-input/3`.
const sceneName = (file) => path.relative(corpus, file).slice(0, -'.json'.length);

const componentNames = (text) => [...text.matchAll(/"component":\s*"([^"]+)"/g)].map((match) => match[1]);

function discoverScenes() {
    // --all-regions compares every region the corpus holds, for a drift run between two editions of react over
    // one corpus; the default keeps the parity sweep's universe (forms, infolists, and layouts files with a form).
    const files = ALL_REGIONS
        ? readdirSync(corpus)
              .filter((entry) => statSync(path.join(corpus, entry)).isDirectory())
              .flatMap((region) => walkJson(path.join(corpus, region)))
        : ['forms', 'infolists']
              .flatMap((region) => walkJson(path.join(corpus, region)))
              .concat(
                  // A layouts file joins the universe when it holds a form of its own.
                  walkJson(path.join(corpus, 'layouts')).filter((file) =>
                      /"form"\s*:/.test(readFileSync(file, 'utf8')),
                  ),
              );
    const kept = [];
    const skipped = [];
    for (const file of files.sort()) {
        const text = readFileSync(file, 'utf8');
        // --no-skip tries every scene, for the same drift run: a renderer that cannot draw a scene is itself
        // drift, and reports as a difference, not a skip.
        const unknown = NO_SKIP ? [] : [...new Set(componentNames(text).filter((name) => SKIP_REASONS.has(name)))];
        const name = sceneName(file);
        if (unknown.length === 0) kept.push(name);
        else
            skipped.push({
                name,
                components: unknown.map((component) => `${component} (${SKIP_REASONS.get(component)})`),
            });
    }
    return { kept, skipped };
}

// ── Scenes whose difference is known and explained (extend as trims land and close) ──────────────────────────

const KNOWN = {
    // The ui-sdk finds a part's element by its slot name, so two parts cannot share one element: where react
    // merges the chip into the sortable item, vue keeps a nested element, and the drag works.
    'layouts/compose/7': 'the sortable chip is the item in react and nested in vue',
    'forms/tags-input/9': 'the sortable chip is the item in react and nested in vue',
    'forms/tags-input/10': 'the sortable chip is the item in react and nested in vue',
    // A part's data-slot: react's render prop lets the rendered element's name win, vue's keeps the component's.
    'layouts/section-and-fieldset/7': 'the collapsible trigger renders as button in react, as its part in vue',
    'layouts/section-and-fieldset/8': 'the collapsible trigger renders as button in react, as its part in vue',
    'infolists/code-entry/1': 'code entry waits for the CodeMirror dep',
    // The fork react's file field predates these scenes' contract and draws nothing; the vue field draws them whole.
    'forms/file-upload/4': 'the fork react file field draws nothing on the scene',
    'forms/file-upload/5': 'the fork react file field draws nothing on the scene',
    'forms/file-upload/avatar': 'the fork react file field draws nothing on the scene',
    'forms/file-upload/count': 'the fork react file field draws nothing on the scene',
    'forms/file-upload/image-dimensions': 'the fork react file field draws nothing on the scene',
    'forms/file-upload/sizes': 'the fork react file field draws nothing on the scene',
};

// ── The profiler ──────────────────────────────────────────────────────────────────────────────────────────────

// One line per element: `[data-slot]|tag + its attributes (no id/for/aria-describedby/class/data-filled/style/
// data-v-*) + its classes as a sorted set`; one line per non-blank text node. A part's `data-slot` heads the line
// where present, as the manual sweep's profile did.
const PROFILE_IN_PAGE = () => {
    const HEADLESS_ATTRS = new Set([
        'id',
        'for',
        'class',
        'style',
        'data-filled',
        'data-slot',
        // A reference to a generated id: both editions mint their own (`_r_0_` vs `v-0`), like `id` itself.
        'aria-labelledby',
        'aria-describedby',
        'aria-controls',
        'aria-owns',
        'aria-activedescendant',
    ]);
    const lines = [];
    const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent.replace(/\s+/g, ' ').trim();
            if (text) lines.push(`#text ${text}`);
            return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const slot = node.getAttribute('data-slot');
        // The two editions set attributes in different orders and their values can hold spaces, so the SET is
        // what parity means: sorted, quoted tokens.
        const attrs = [...node.attributes]
            .filter(({ name }) => !HEADLESS_ATTRS.has(name) && !name.startsWith('data-v-'))
            .map(({ name, value }) => `${name}=${JSON.stringify(value)}`)
            .sort();
        const classes = (node.getAttribute('class') ?? '')
            .split(/\s+/)
            .filter((name) => name && !name.startsWith('lucide-'))
            .sort()
            .join(' ');
        lines.push(
            `${slot ? `[${slot}]` : node.tagName.toLowerCase()}${attrs.length ? ` ${attrs.join(' ')}` : ''} {${classes}}`,
        );
        for (const child of node.childNodes) walk(child);
    };
    walk(document.body);
    return lines;
};

// The two editions' own differences, normalised away so they bury nothing (measured by the manual sweep, its
// lesson 44, plus the icon library's):
//   - a hidden `*-form-input` carries its value as an attribute in vue and as a child option's text in react;
//   - a controlled textarea holds its value as a property in vue and as child text in react;
//   - the vue tooltip keeps its closed content in the document, react's adds it only when it opens;
//   - the icon library names its svgs differently across editions (react's lucide also prints the old
//     `lucide-wand-2`-style alias); the glyph's paths are identical, so the name classes drop;
//   - an attribute react prints and vue omits is NOT normalised — that one is real.
function normalise(lines) {
    const out = [];
    let dropNextText = false;
    for (const line of lines) {
        if (dropNextText && line.startsWith('#text')) {
            dropNextText = false;
            continue;
        }
        dropNextText = false;
        const head = line.slice(0, line.indexOf(' ') > 0 ? line.indexOf(' ') : line.length);
        const isFormInput = /^\[[\w-]+-form-input\]$/.test(head);
        const isTextarea = head === '[textarea]' || head === 'textarea';
        const isTooltip = head === '[tooltip-content]' || head === '[tooltip-arrow]';
        if (isFormInput) out.push(line.replace(/ value="[^"]*"/g, ''));
        else if (isTooltip) out.push(null);
        else out.push(line);
        if (isFormInput || isTextarea || head === '[tooltip-content]') dropNextText = true;
    }
    return out.filter((line) => line !== null);
}

// ── The frames ────────────────────────────────────────────────────────────────────────────────────────────────

// Any answer at all counts — a dev server's first hit can be a slow cold transform, and a scene URL, not the
// root, is what the sweep asks it for.
async function reachable(url) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
            await fetch(`${url}/?scene=forms/text-input/1&appearance=dark`, { signal: AbortSignal.timeout(10_000) });
            return true;
        } catch {
            if (attempt === 1) return false;
        }
    }
    return false;
}

async function openFrame(base, browser) {
    const context = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    const page = await context.newPage();
    return { context, page, base };
}

async function gotoScene(frame, scene) {
    const { page, base } = frame;
    // One transient abort (a dev server mid-reload, say) shouldn't kill a long run; the second failure is real.
    for (let attempt = 0; ; attempt += 1) {
        try {
            await page.goto(`${base}/?scene=${encodeURIComponent(scene)}&appearance=dark`, { waitUntil: 'load' });
            return;
        } catch (error) {
            if (attempt >= 1) throw error;
        }
    }
}

async function profileStable(frame, scene) {
    const { page } = frame;
    const problems = [];
    const onProblem = (text) => {
        if (problems.length < 5) problems.push(text.slice(0, 300));
    };
    page.on('pageerror', (error) => onProblem(`pageerror: ${error}`));
    page.on('console', (message) => {
        // Lesson 23's pre-existing slot-default warnings are noise; a scene's own errors are not.
        if (
            message.type() === 'error' &&
            !message.text().includes('Slot default invoked outside of the render function')
        )
            onProblem(`console: ${message.text()}`);
    });
    try {
        // A cold server discovers a dependency mid-run and reloads every open page; the stability loop starts
        // over, up to three times, before a scene is called unstable.
        for (let restart = 0; ; restart += 1) {
            try {
                if (restart > 0) problems.push(`the frame reloaded mid-read (try ${restart + 1})`);
                if (restart > 2) return { lines: [], stable: false, problems };
                await gotoScene(frame, scene);
                // The icons load over dynamic imports in the vue frame (a skeleton holds their place), and
                // fields draw as their chunks land, so the scene is only comparable once the network has gone
                // quiet.
                await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
                let previous = null;
                let identical = 0;
                const deadline = Date.now() + LOAD_TIMEOUT_MS;
                let lines = [];
                for (;;) {
                    lines = await page.evaluate(PROFILE_IN_PAGE);
                    const hash = createHash('sha1').update(lines.join('\n')).digest('hex');
                    if (hash === previous) identical += 1;
                    else identical = 0;
                    previous = hash;
                    // The profile is taken when it has held steady across three polls — react draws fields as
                    // chunks land, so a fixed sleep lies.
                    if (identical >= STABLE_POLLS - 1) return { lines, stable: true, problems };
                    if (Date.now() > deadline) return { lines, stable: false, problems };
                    await new Promise((pause) => setTimeout(pause, POLL_MS));
                }
            } catch (error) {
                // An evaluate or a goto whose page was reloaded under it. Anything else is real and rethrown.
                if (!/context was destroyed|Execution context|Target closed/i.test(String(error))) throw error;
            }
        }
    } finally {
        page.off('pageerror', onProblem);
        page.removeAllListeners('console');
    }
}

// ── The comparison ────────────────────────────────────────────────────────────────────────────────────────────

function firstDifferences(a, b, limit) {
    const diffs = [];
    for (let at = 0; at < Math.max(a.length, b.length) && diffs.length < limit; at += 1) {
        if (a[at] === b[at]) continue;
        diffs.push({
            line: at,
            [REACT_LABEL]: a[at] ?? '(absent)',
            [VUE_LABEL]: b[at] ?? '(absent)',
        });
    }
    return diffs;
}

// ── The run ───────────────────────────────────────────────────────────────────────────────────────────────────

const [vueUp, reactUp] = await Promise.all([reachable(VUE_URL), reachable(REACT_URL)]);
if (!vueUp || !reactUp) {
    console.error(`The frames are not both up:
  vue   ${VUE_URL} ${vueUp ? '✓' : '✗ — start it with `npm run dev:preview` from packages/vue'}
  react ${REACT_URL} ${reactUp ? '✓' : '✗ — start it with `npx vite --config vite.preview.config.ts --port 8135` from packages/react'}`);
    process.exit(2);
}

const { kept, skipped } = discoverScenes();
const scenes = ONLY ? kept.filter((name) => name.includes(ONLY)) : kept;
if (ONLY && scenes.length === 0) {
    console.error(`No kept scene matches --only ${ONLY}`);
    process.exit(2);
}

const browser = await chromium.launch({ headless: true }).catch(async () =>
    // The downloaded headless shell is optional; the machine's own Chrome drives the sweep as well.
    chromium.launch({ headless: true, channel: 'chrome' }),
);
const vueFrame = await openFrame(VUE_URL, browser);
const reactFrame = await openFrame(REACT_URL, browser);

const results = [];
const startedAt = Date.now();
try {
    if (!NO_WARM) {
        // A cold vite server discovers its dependencies as scenes use them, and each discovery reloads every
        // open page; this pass lets that happen before anything is measured.
        console.log(`Warming both frames over ${scenes.length} scenes…`);
        for (const scene of scenes) {
            for (const frame of [reactFrame, vueFrame]) {
                await gotoScene(frame, scene).catch(() => {});
                await frame.page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
            }
        }
        console.log('Warm; measuring.');
    }
    for (const [index, scene] of scenes.entries()) {
        // The react side is the reference: its lines come first, so a diff prints react's expectation first.
        const reference = await profileStable(reactFrame, scene);
        const vue = await profileStable(vueFrame, scene);
        // The comparison happens over the NORMALISED profiles — the normalisation is the contract's own
        // edition noise, so it must not count.
        const referenceLines = normalise(reference.lines);
        const vueLines = normalise(vue.lines);
        const same = reference.stable && vue.stable && referenceLines.join('\n') === vueLines.join('\n');
        const explained = KNOWN[scene];
        const verdict = same ? 'SAME' : explained ? 'KNOWN' : 'DIFF';
        results.push({
            scene,
            verdict,
            ...(explained ? { reason: explained, sameAfterAll: same } : {}),
            ...(!same ? { [REACT_LABEL]: referenceLines, [VUE_LABEL]: vueLines } : {}),
            ...((!reference.stable || !vue.stable) && {
                unstable: !reference.stable ? REACT_LABEL : VUE_LABEL,
            }),
            ...((reference.problems.length > 0 || vue.problems.length > 0) && {
                problems: { [REACT_LABEL]: reference.problems, [VUE_LABEL]: vue.problems },
            }),
        });
        const marker = same ? 'same' : explained ? 'known' : 'DIFF';
        console.log(`[${index + 1}/${scenes.length}] ${marker.padEnd(5)} ${scene}`);
        if (verdict === 'DIFF') {
            const diffs = firstDifferences(referenceLines, vueLines, MAX_DIFF_LINES);
            for (const diff of diffs) {
                console.log(`         @${diff.line}`);
                console.log(`           ${REACT_LABEL}: ${diff[REACT_LABEL]}`);
                console.log(`           ${VUE_LABEL}:   ${diff[VUE_LABEL]}`);
            }
        }
    }
} finally {
    await browser.close();
}

const count = (verdict) => results.filter(({ verdict: seen }) => seen === verdict).length;
const regionOf = (scene) => scene.split('/')[0];
const perRegion = {};
for (const [region, rows] of Object.entries(Object.groupBy(results, ({ scene }) => regionOf(scene)))) {
    perRegion[region] = {
        scenes: rows.length,
        SAME: rows.filter(({ verdict }) => verdict === 'SAME').length,
        KNOWN: rows.filter(({ verdict }) => verdict === 'KNOWN').length,
        DIFF: rows.filter(({ verdict }) => verdict === 'DIFF').length,
    };
}

const report = {
    startedAt: new Date(startedAt).toISOString(),
    durationMs: Date.now() - startedAt,
    frames: { [REACT_LABEL]: REACT_URL, [VUE_LABEL]: VUE_URL },
    universe: { kept: kept.length, skipped: skipped.length },
    totals: { scenes: results.length, SAME: count('SAME'), KNOWN: count('KNOWN'), DIFF: count('DIFF') },
    perRegion,
    results,
    skipped,
};
writeFileSync(OUT, `${JSON.stringify(report, null, 2)}\n`);

console.log(
    `\n${results.length} scenes in ${(report.durationMs / 1000).toFixed(0)}s — SAME ${count('SAME')}, KNOWN ${count('KNOWN')}, DIFF ${count('DIFF')} (${kept.length} kept, ${skipped.length} skipped by classification)`,
);
for (const [region, row] of Object.entries(perRegion)) {
    console.log(`  ${region}: ${row.scenes} scenes — SAME ${row.SAME}, KNOWN ${row.KNOWN}, DIFF ${row.DIFF}`);
}
console.log(`Results: ${OUT}`);

process.exit(count('DIFF') > 0 ? 1 : 0);
