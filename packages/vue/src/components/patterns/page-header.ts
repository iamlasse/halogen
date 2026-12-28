import { inject, computed, type ComputedRef, type InjectionKey } from 'vue';
import { useIsBelow } from '@/lib/use-breakpoint';

// The page header's actions sit inside its header, which provides this in its own setup — nothing else does.
const KEY: InjectionKey<true> = Symbol('in-page-header');

// Whether the page header's actions fold into its More menu: below `sm`, and only inside a page header, where the
// title that a main action would take the room of is the page's own. The header provides the key; the bar reads it.
export function useFoldsActions(): ComputedRef<boolean> {
    const inHeader = inject(KEY, false);
    // The breakpoint's composable subscribes on mount, so it runs at the bar's setup, not inside the computed.
    const below = useIsBelow('sm');
    return computed(() => below.value && inHeader);
}

// For the page header's own setup, when its pattern lands with the pages batch.
export function foldsActionsKey() {
    return KEY;
}
