<script lang="ts">
import type { Resource, ResourceRecord } from '@halogenhq/core';

type Scene = { resource: Resource; records: ResourceRecord[] };

// A scene of the corpus, for its row actions as the server sends them. A glob takes its pattern and its options
// written out.
const scenes = import.meta.glob<Scene>('@corpus/previews/tables/text-column/1.json', {
    eager: true,
    import: 'default',
});
</script>

<script setup lang="ts">
import type { Action, ActionItem } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import type { RunOptions } from '@halogenhq/core/action-run';
import { computed, reactive, watch } from 'vue';
import RowActionsList from './row-actions-list.vue';
import { useActionRunner } from '@/components/actions/action-runner';
import { registerHalogenComponent } from '@halogenhq/core/registry';
import { defineComponent, h } from 'vue';

// The component that the panel's render hooks name: the fixture's stand-in for a host's own, drawn beside every
// actions cell of the page as the hooks ask.
const RowActionsBadge = defineComponent({
    props: { props: { type: Object, default: () => ({}) } },
    setup(ownProps) {
        return () =>
            h(
                'span',
                {
                    'data-halogen-row-hook': ownProps.props?.when ?? '',
                    style: 'font-size: 0.75rem; color: var(--muted-foreground); border: 1px dashed var(--border); padding: 0 0.25rem;',
                },
                `hook:${ownProps.props?.when ?? ''}`,
            );
    },
});
registerHalogenComponent('fixture-row-actions-badge', async () => ({ default: RowActionsBadge }));

// The harness's stylesheet holds only the classes the package's sources name, so the fixture's own layout rides in
// inline styles, as the other fixtures' do.
const CARD = {
    border: '1px solid var(--border)',
    borderRadius: '0.75rem',
    padding: '1rem',
    minWidth: '0',
    flex: '1 1 30rem',
} as const;
const CELL = { border: '1px solid var(--border)', padding: '0.25rem 0.5rem', verticalAlign: 'top' } as const;

const [scene] = Object.values(scenes);
// Every ability and every action is allowed.
const allowed = (items: ActionItem[]) => Object.fromEntries(actionsOf(items).map((action) => [action.name, {}]));
const corpus = {
    resource: scene.resource,
    items: scene.resource.table.recordActions,
    // By the resource's own route key, which is the row's.
    states: Object.fromEntries(
        scene.records.map((record) => [
            String(record[scene.resource.recordRouteKeyName]),
            allowed(scene.resource.table.recordActions),
        ]),
    ),
    records: scene.records.slice(0, 4),
};

// What the runner is asked, since the harness has no server to run an action on. `running` marks one action as
// running, by the URL it runs at.
const runs = reactive<{ list: string; action: string; url: string; options: unknown }[]>([]);
const runnerOf = (list: string) =>
    reactive({
        running: null as string | null,
        run: (action: Action, url: string, _trigger: HTMLElement | null, options?: RunOptions) => {
            runs.push({ list, action: action.name, url, options });
        },
    }) as {
        running: string | null;
        run: (action: Action, url: string, trigger: HTMLElement | null, options?: RunOptions) => void;
    };

// What no scene of the corpus holds: a row's actions of every other shape, on the wire's own shape.
const no = { searchable: false, sortable: false, toggleable: false };
// A form action's modal: the input it collects from a row, with a footer action of its own.
const featureForm: ActionItem = {
    name: 'feature',
    label: 'Feature',
    icon: 'star',
    color: 'primary',
    requiresConfirmation: false,
    modalHeading: 'Feature the post',
    modalDescription: 'The post goes to the front page for a week.',
    modalWidth: 'lg',
    extraFooterActions: [{ name: 'feature-longer', label: 'Feature for a month', icon: 'calendar' }],
    schema: [
        { component: 'TextInput', name: 'headline', label: 'Headline', required: true, autofocus: true },
        { component: 'Textarea', name: 'note', label: 'Note', rows: 2 },
    ],
} as unknown as ActionItem;
const resource = {
    recordRouteKeyName: 'id',
    recordTitleAttribute: 'title',
    modelLabel: 'post',
} as unknown as Resource;
const record = (id: number, title: string): ResourceRecord => ({ id, title });

// A published-post list: one action inline, and a trailing menu with a single item and a labelled section.
const publish: ActionItem[] = [
    { name: 'view', label: 'View', icon: 'eye', requiresConfirmation: false },
    { name: 'publish', label: 'Publish', icon: 'send', color: 'primary', requiresConfirmation: false },
    {
        label: 'Actions',
        icon: 'ellipsis',
        group: [
            { name: 'duplicate', label: 'Duplicate', icon: 'copy', requiresConfirmation: false },
            { name: 'export-pdf', label: 'PDF', icon: 'file-text', color: 'success', requiresConfirmation: false },
            { name: 'export-csv', label: 'CSV', icon: 'file-down', requiresConfirmation: false },
            { name: 'share', label: 'Share', icon: 'share', requiresConfirmation: false },
            { name: 'delete', label: 'Delete', icon: 'trash', color: 'danger', requiresConfirmation: true },
            featureForm,
        ],
    },
];
const publishStates = {
    '1': {
        view: { url: '/admin/posts/1' },
        publish: {},
        duplicate: {},
        'export-pdf': { label: 'PDF export' },
        'export-csv': {},
        share: { disabled: true, tooltip: 'Publish the post first.' },
        delete: {},
        feature: {},
        'feature-longer': {},
    },
    // A draft: nothing to publish, and little to do.
    '2': { view: { url: '/admin/posts/2' }, delete: {} },
    // Ready, with no menu at all.
    '3': { publish: {} },
};

// A list whose row joins its buttons, the last of which opens a menu of its own.
const joined: ActionItem[] = [
    {
        buttonGroup: true,
        size: 'sm',
        outlined: true,
        group: [
            { name: 'duplicate', label: 'Duplicate', icon: 'copy', requiresConfirmation: false },
            { name: 'publish', label: 'Publish', icon: 'send', color: 'primary', requiresConfirmation: false },
            {
                label: 'More',
                icon: 'chevron-down',
                tooltip: 'More actions',
                group: [
                    { name: 'archive', label: 'Archive', icon: 'archive', requiresConfirmation: false },
                    { name: 'delete', label: 'Delete', icon: 'trash', color: 'danger', requiresConfirmation: true },
                ],
            },
        ],
    },
];
const joinedRecords = [record(1, 'Wireless headphones'), record(2, 'Sport earbuds'), record(3, 'USB-C cable')];
const joinedRunner = runnerOf('joined');
// The first row's Duplicate is running, by the URL it runs at.
joinedRunner.running = '/admin/posts/1/actions/duplicate';

const runners = { corpus: runnerOf('corpus'), publish: runnerOf('publish'), joined: joinedRunner };

// The form action's modal, which the real runner holds (the stub runners above record a run; they open nothing).
const featureRunner = useActionRunner(() => ({ slug: 'posts', resourceUrl: '/admin/posts' }));
// The list's row follows the running endpoint as a plain string, as its prop asks.
const featureListRunner = reactive({
    run: featureRunner.run,
    running: '' as string | null,
});
watch(
    () => featureRunner.running.value,
    (running) => (featureListRunner.running = running),
);
const featureStates = { '1': { feature: {}, 'feature-longer': {} } };
const featureRecords = [record(1, 'Wireless headphones')];
const featureItems: ActionItem[] = [featureForm];

// The last run, on screen: what the runner was asked for.
const last = computed(() => runs.at(-1));
</script>

<template>
    <div data-halogen-row-actions="" style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start">
        <RowActionsList
            name="text-column/1 · the corpus's own row actions"
            :resource="corpus.resource"
            :items="corpus.items"
            :states="corpus.states"
            :records="corpus.records"
            :runner="runners.corpus"
            :card="CARD"
            :cell="CELL"
        />
        <RowActionsList
            name="fixture/row-actions · one inline, a trailing menu with a section"
            :resource="resource"
            :items="publish"
            :states="publishStates"
            :records="[record(1, 'Wireless headphones'), record(2, 'Sport earbuds'), record(3, 'USB-C cable')]"
            :runner="runners.publish"
            :card="CARD"
            :cell="CELL"
        />
        <RowActionsList
            name="fixture/row-actions-joined-alone · the same, its menus its own"
            :resource="resource"
            :items="joined"
            :states="{ 1: { duplicate: {}, publish: {}, archive: {}, delete: {} } }"
            :records="joinedRecords"
            :shared="false"
            :runner="runners.joined"
            :card="CARD"
            :cell="CELL"
        />
        <RowActionsList
            name="fixture/row-actions-joined · buttons joined, the last a menu"
            :resource="resource"
            :items="joined"
            :states="{ 1: { duplicate: {}, publish: {}, archive: {}, delete: {} } }"
            :records="joinedRecords"
            :runner="runners.joined"
            :card="CARD"
            :cell="CELL"
        />
        <RowActionsList
            name="fixture/row-actions · a form action's modal, on the real runner"
            :resource="resource"
            :items="featureItems"
            :states="featureStates"
            :records="featureRecords"
            :runner="featureListRunner"
            :card="CARD"
            :cell="CELL"
        />
        <!-- The real runner's one modal, which the page renders once. -->
        <component :is="featureRunner.modal" />
        <!-- What the runner was last asked, since nothing runs it. -->
        <output
            v-if="last"
            data-halogen-last-run=""
            style="flex: 1 1 100%; font-size: 0.75rem; color: var(--muted-foreground)"
            >{{ JSON.stringify(last) }}</output
        >
    </div>
</template>
