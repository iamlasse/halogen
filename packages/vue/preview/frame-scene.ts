import {
    managerProp,
    type ActionView,
    type BulkActionNames,
    type EntryAction,
    type RecordAbilities,
    type RecordActionStates,
    type ResourceRecord,
    type TableQuery,
} from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import {
    isScene,
    sceneKind,
    type ListScene,
    type MenuScene,
    type ResourcePageScene,
    type Scene,
} from '@halogenhq/conformance/scene';
import { h, type VNode } from 'vue';
import ActionTrigger from '@/components/actions/action-trigger.vue';

export const catalogUrl = '/admin/lang/en.js';

// The components read its props through `usePage`.
export type ScenePage = { url: string; props: Record<string, unknown> };

// The panel at `/admin`, in `en`, with what `scene` adds to its props. An action's modal, a resource's whole page and a
// dashboard's page show without the panel's navigation and top bar, which the scene doesn't hold.
export function scenePage(scene: Scene): ScenePage {
    const panel = {
        path: '/admin',
        locale: 'en',
        catalogUrl,
        formattingLocale: 'en',
        timezone: 'UTC',
        brandName: 'The Forge',
        loginField: 'email',
        navigation: [],
        sidebar: {},
    };
    const page: ScenePage = { url: '/admin', props: { panel, auth: { user: null } } };
    if (['action', 'resourcePage', 'dashboard'].includes(sceneKind(scene))) {
        page.props.panel = { ...panel, withoutNavigation: true, withoutTopbar: true, sidebar: { collapsible: 'none' } };
    }
    if (isScene(scene, 'form') && scene.props?.aiAccess) page.props.aiAccess = scene.props.aiAccess;
    if (isScene(scene, 'resourcePage')) {
        page.url = `/admin/${scene.resource.slug}`;
        Object.assign(page.props, resourcePageProps(scene));
    }
    if (isScene(scene, 'list') && scene.resource.table.headerActions.length > 0) {
        page.props[managerProp('posts')] = listProps(scene).manager;
    }
    if (isScene(scene, 'dashboard')) {
        page.url = scene.dashboard.url;
        Object.assign(page.props, { dashboard: scene.dashboard, filters: {}, filterErrors: {}, optionLabels: null });
    }
    if (isScene(scene, 'widgets') || isScene(scene, 'dashboard')) {
        for (const [name, data] of Object.entries(scene.data)) page.props[`widget:${name}`] = data;
    }
    if (isScene(scene, 'menu')) Object.assign(page.props, menuProps(scene, page.props.panel as typeof panel));
    const renderHooks = isScene(scene, 'renderHook') ? scene.renderHooks : 'props' in scene && scene.props?.renderHooks;
    if (renderHooks) page.props.panel = { ...(page.props.panel as typeof panel), renderHooks };
    if (isScene(scene, 'customPage')) page.url = scene.page.url;
    return page;
}

// Drawn as the View page draws an entry's or a section's action, with no server to run it on.
export function shownAction(view?: ActionView) {
    return ({ action, state }: EntryAction): VNode | null =>
        state
            ? h(ActionTrigger, {
                  action,
                  state,
                  view: view ?? (action.icon ? 'iconButton' : 'link'),
                  running: false,
                  onRun: () => {},
              })
            : null;
}

function menuProps(scene: MenuScene, panel: Record<string, unknown>): Record<string, unknown> {
    const user = { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', avatarUrl: null };
    if (scene.menu === 'user') {
        return {
            auth: { user },
            panel: {
                ...panel,
                userMenu: { position: 'topbar', groups: [[{ label: 'Profile', url: '/admin/profile' }]] },
            },
        };
    }
    const menu = { withoutSwitcher: true, items: [{ label: 'Masthead', url: '/admin/forge/masthead' }] };
    return { auth: { user }, panel: { ...panel, tenant: { name: 'The Forge', url: '/admin/forge', menu } } };
}

// Every ability and every action is allowed.
export function listProps({ resource, records, props }: ListScene) {
    const key = (record: ResourceRecord) => String(record[resource.recordRouteKeyName]);
    const each = <T>(value: (record: ResourceRecord) => T) =>
        Object.fromEntries(records.map((record) => [key(record), value(record)]));
    const can: RecordAbilities = each(() => ['view', 'update', 'delete']);
    const recordActions: RecordActionStates = each(() =>
        Object.fromEntries(actionsOf(resource.table.recordActions).map((action) => [action.name, {}])),
    );
    const bulkActions: BulkActionNames = each(() =>
        actionsOf(resource.table.toolbarActions)
            .filter((action) => !action.resourceAction)
            .map((action) => action.name),
    );
    const toolbarStates = Object.fromEntries(
        actionsOf(resource.table.toolbarActions)
            .filter((action) => action.resourceAction)
            .map((action) => [action.name, {}]),
    );
    const query: TableQuery = {
        search: null,
        searchColumns: {},
        sort: [],
        group: null,
        page: 1,
        cursor: null,
        perPage: resource.table.defaultPaginationPageOption || 10,
        filters: {},
        tab: null,
        ...props?.query,
    };
    const paginator = {
        current_page: 1,
        last_page: 1,
        per_page: query.perPage ?? 10,
        total: records.length,
        from: records.length ? 1 : null,
        to: records.length || null,
        links: [],
        path: '/admin/posts',
        first_page_url: '/admin/posts?page=1',
        last_page_url: '/admin/posts?page=1',
        next_page_url: null,
        prev_page_url: null,
        ...props?.paginator,
        data: records,
    };
    const manager = { resource, optionLabels: {}, records: paginator, can, recordActions, query };
    return { can, recordActions, bulkActions, toolbarStates, query, paginator, manager };
}

// Every ability and every action is allowed, as on the list (see `listProps`).
export function resourcePageProps(scene: ResourcePageScene): Record<string, unknown> {
    const { resource, headerActions, props } = scene;
    const actionStates = Object.fromEntries(actionsOf(headerActions).map((action) => [action.name, {}]));
    const formActions = props?.formActions ?? {};
    const shared = { resource, headerActions, actionStates, headerWidgets: [], footerWidgets: [], subNavigation: [] };
    const record = {
        optionLabels: props?.optionLabels ?? {},
        fileUrls: {},
        downloadUrls: {},
        entryUrls: props?.entryUrls ?? {},
    };
    switch (scene.resourcePage) {
        case 'index': {
            const list = listProps({ resource, records: scene.records ?? [], props });
            return {
                ...shared,
                records: list.paginator,
                can: list.can,
                recordActions: list.recordActions,
                bulkActions: list.bulkActions,
                query: list.query,
                groups: props?.groups,
                pageSummaries: props?.pageSummaries ?? null,
                allSummaries: props?.allSummaries ?? null,
                lazyStates: props?.lazyStates,
                tabCounts: props?.tabCounts,
                savedViews: props?.savedViews ?? null,
                canCreate: true,
                simple: scene.simple ?? false,
            };
        }
        case 'create':
            return { ...shared, optionLabels: record.optionLabels, formActions };
        default:
            return { ...shared, ...record, record: scene.record, formActions, canView: true, relationManagers: [] };
    }
}
