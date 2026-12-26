import {
    isSafeUrl,
    isPanelUrl,
    pathOf,
    readJson,
    removeStorage,
    SINGLE_KEYS,
    writeJson,
    type Action,
    type RecordActionState,
} from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { actionLabel, builtinName } from '@/components/actions/builtin-actions';
import { usePanel } from '@/lib/panel-context';
import { useTranslator } from '@/lib/i18n';
import { shortcuts } from '@ui-sdk/vue/shortcuts';
import {
    computed,
    onBeforeUnmount,
    onMounted,
    readonly,
    ref,
    shallowRef,
    toValue,
    watch,
    type ComputedRef,
    type MaybeRefOrGetter,
    type Ref,
} from 'vue';

// The page offers it while the component that declares it is mounted.
export type KeyBinding = {
    // Such as an action's name. The shortcut sheet lists it once, however many components bind it.
    id: string;
    // As the shortcut sheet and the command palette name it.
    label: string;
    // In UI SDK's syntax, as the schema writes them: `mod+shift+p`, or several apart by spaces, `p mod+p`.
    keys: string;
    run: () => void;
    // Not while an action runs already, for example.
    isEnabled?: () => boolean;
    // It runs on the row that has the focus.
    onRow?: boolean;
    // The panel's own, such as the command palette's, rather than the page's.
    isPanel?: boolean;
};

// In the order that the components declared them.
const registered = shallowRef(new Map<symbol, KeyBinding[]>());
const all = computed(() => [...registered.value.values()].flat());

function publish(id: symbol, bindings: KeyBinding[] | undefined) {
    const next = new Map(registered.value);
    if (bindings) next.set(id, bindings);
    else next.delete(id);
    registered.value = next;
}

// The single-key bindings drop out of a binding's keys while the user has turned them off. Each runs the latest `run`
// that `bindings` gives.
export function useKeyBindings(bindings: MaybeRefOrGetter<KeyBinding[]>) {
    const id = Symbol('key-bindings');
    const signature = computed(() =>
        JSON.stringify(
            toValue(bindings).map(({ id, label, keys, onRow, isPanel }) => [id, label, keys, onRow, isPanel]),
        ),
    );
    const latest = () => toValue(bindings);
    let off: (() => void) | undefined;
    const register = () => {
        off?.();
        const held = latest().map((binding, index) => ({
            ...binding,
            run: () => latest()[index]?.run(),
            isEnabled: () => latest()[index]?.isEnabled?.() ?? true,
        }));
        const unregister = held.map((binding) =>
            // The keys are read on each press, so that the single-key preference applies at once.
            shortcuts.register(() => availableKeys(binding.keys), binding.run, {
                description: binding.label,
                when: binding.isEnabled,
            }),
        );
        publish(id, held);
        off = () => {
            for (const stop of unregister) stop();
            publish(id, undefined);
        };
    };
    onMounted(() => watch(signature, register, { immediate: true }));
    onBeforeUnmount(() => off?.());
}

export function useRegisteredKeyBindings(): ComputedRef<KeyBinding[]> {
    return all;
}

// Each once, though two of a page's lists may declare the same action.
export function pageKeyBindings(bindings: KeyBinding[]) {
    const seen = new Set<string>();
    return bindings.filter((binding) => !binding.isPanel && !seen.has(binding.id) && seen.add(binding.id));
}

// A user who speaks to the page or types by mistake turns the single-key shortcuts off (WCAG 2.1.4). It is a preference
// of the browser's user, as the theme is, which a logout keeps.
const singleKeys = ref(true);
let followed = false;

function readSingleKeys() {
    return readJson(SINGLE_KEYS, 'text') !== 'off';
}

export function useSingleKeyShortcuts(): [Readonly<Ref<boolean>>, (enabled: boolean) => void] {
    onMounted(() => {
        if (followed) return;
        followed = true;
        singleKeys.value = readSingleKeys();
        window.addEventListener('storage', () => (singleKeys.value = readSingleKeys()));
    });
    const set = (enabled: boolean) => {
        if (enabled) removeStorage(SINGLE_KEYS);
        else writeJson(SINGLE_KEYS, 'off', 'text');
        singleKeys.value = enabled;
    };
    return [readonly(singleKeys), set];
}

// One character key without ⌘, Ctrl or Alt.
export function isSingleKey(binding: string) {
    const parts = binding.split('+');
    const key = parts.at(-1) ?? '';
    return !parts.includes('mod') && !parts.includes('alt') && !['enter', 'backspace', 'delete'].includes(key);
}

// Without the single-key ones while the user has turned them off.
export function availableKeys(keys: string) {
    if (readSingleKeys()) return keys;
    return keys
        .split(' ')
        .filter((binding) => !isSingleKey(binding))
        .join(' ');
}

// The actions whose shortcuts a page binds, as its triggers draw them.
export type ActionRun = {
    // By the action's name. One without a state isn't shown.
    states: Record<string, RecordActionState>;
    run: (action: Action, trigger: HTMLElement | null) => void;
    running: string | undefined;
};

// Each action's shortcut runs once, though several of a page's lists may declare it.
export function useActionKeyBindings(actions: MaybeRefOrGetter<Action[]>, shown: () => ActionRun) {
    const bindingOf = useActionBinding(shown);
    useKeyBindings(
        computed(() =>
            toValue(actions)
                .filter((action) => shown().states[action.name] && action.keyBindings)
                .map(bindingOf),
        ),
    );
}

// `list` is the `data-halogen-table` that holds the rows, each with its record's key in `data-record-row`. One binding
// for each action serves them all, and runs what `runOn` gives for the row that has the focus.
export function useRowKeyBindings(
    actions: MaybeRefOrGetter<Action[]>,
    list: MaybeRefOrGetter<HTMLElement | null>,
    runOn: (key: string) => ActionRun | null,
) {
    const bindingOf = useActionBinding(() => {
        const row = document.activeElement?.closest<HTMLElement>('[data-record-row]');
        return row && row.closest('[data-halogen-table]') === toValue(list) ? runOn(row.dataset.recordRow!) : null;
    });
    useKeyBindings(
        computed(() =>
            toValue(actions)
                .filter((action) => action.keyBindings)
                .map((action) => ({ ...bindingOf(action), onRow: true })),
        ),
    );
}

// An action runs as its trigger would, opening its modal first or following its URL.
function useActionBinding(shown: () => ActionRun | null): (action: Action) => KeyBinding {
    const panel = usePanel();
    const t = useTranslator();
    return (action) => ({
        id: action.name,
        label: actionLabel(action, t),
        keys: action.keyBindings ?? '',
        isEnabled: () => {
            const on = shown();
            const state = on?.states[action.name];
            return !!state && !state.disabled && on?.running !== action.name;
        },
        run: () => {
            const on = shown();
            const url = on?.states[action.name]?.url;
            if (url && !action.inModal) follow(action, url, panel.value.path);
            else on?.run(action, focused());
        },
    });
}

function follow(action: Action, url: string, panelPath: string) {
    if (!isSafeUrl(url)) return;
    if (action.openUrlInNewTab) window.open(url, '_blank', 'noopener,noreferrer');
    else if (builtinName(action) || isPanelUrl(url, panelPath)) router.visit(pathOf(url));
    else window.location.assign(url);
}

// The focus returns to it once a modal that a shortcut opened closes.
function focused(): HTMLElement | null {
    return document.activeElement instanceof HTMLElement ? document.activeElement : null;
}
