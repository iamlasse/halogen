import { computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter } from 'vue';

type Container = HTMLElement | null;

// A joined group's popups render beside it: its child rules would round the last popup as its last button
// (shadcn-ui/ui#13019). The group's container comes with the group's slice.
export const POPUP_CONTAINER: InjectionKey<ComputedRef<Container | undefined>> = Symbol('halogen-popup-container');

export function providePopupContainer(container: MaybeRefOrGetter<Container>): void {
    provide(
        POPUP_CONTAINER,
        computed(() => toValue(container) ?? undefined),
    );
}

const NOWHERE: ComputedRef<Container | undefined> = computed(() => undefined);

// Where a popup of the group renders, or `undefined` outside one. A ref either way: a template unwraps a ref it reads
// by its name and a render function reads `.value`, so the two only agree when the answer is one kind of thing.
export function usePopupContainer(): ComputedRef<Container | undefined> {
    return inject(POPUP_CONTAINER, NOWHERE);
}
