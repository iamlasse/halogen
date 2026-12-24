import type { FormAction, FormSnapshot, FormStore } from '@halogenhq/core';
import { computed, inject, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue';
import { useSnapshot } from '@/lib/use-snapshot';

// Where the triggers of a place draw: a field's hint, its input group's affix, or a row of its own.
export type FormActionsPlace = 'hint' | 'affix' | 'row';

// A repeater's and a builder's items show no action, so their fields read the form's own store. The form renderer
// provides it; nothing outside a form has one.
export const FORM_STORE: InjectionKey<FormStore> = Symbol('halogen-form-store');

export function useFormContext(): FormStore | null {
    return inject(FORM_STORE, null);
}

// Whether `holds` of the form around the field, if it has one.
export function useFormHolds(holds: (form: FormSnapshot) => boolean): Readonly<Ref<boolean>> {
    const store = inject(FORM_STORE, null);
    if (!store) return ref(false);
    return useSnapshot(store, (form) => holds(form));
}

// Whether the page shows the record as it is, which a form's heading styles as a view, not an edit.
export function useIsViewPage(): Readonly<Ref<boolean>> {
    return useFormHolds((form) => form.operation === 'view');
}

// The input then has a box.
export function useHasAffixActions(...actions: (FormAction[] | null | undefined)[]): Readonly<Ref<boolean>> {
    const store = inject(FORM_STORE, null);
    if (!store) return ref(false);
    const form = useSnapshot(store, (form) => form);
    return computed(() => {
        void form.value;
        return actions.some((list) => list?.some((action) => store.actionState(action)));
    });
}

// Those of `actions` that the form shows, each with its state. The state reads the store, so the computed follows
// the form's snapshot, which changes only when the store says so, and the actions, whose list may follow props.
export function useShownActions(store: FormStore, actions: () => FormAction[]): ComputedRef<ShownAction[]> {
    const form = useSnapshot(store, (form) => form);
    return computed(() => {
        void form.value;
        return actions().flatMap((action) => {
            const state = store.actionState(action);
            return state ? [{ action, state }] : [];
        });
    });
}

export type ShownAction = { action: FormAction; state: NonNullable<ReturnType<FormStore['actionState']>> };
