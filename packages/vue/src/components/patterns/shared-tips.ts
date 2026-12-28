import type { PopoverController } from '@ui-sdk/vue/popover';
import type { TooltipController } from '@ui-sdk/vue/tooltip';
import { inject, type InjectionKey } from 'vue';

// One tooltip and one popover for every Tip and Reason within, such as a table's rows, which each open on the
// trigger that asks. The provider (`shared-tips.vue`) holds the two popups; the triggers connect through the
// controllers, and a Tip or Reason outside a provider carries its own, as react's does without the context.
export type SharedTips = {
    tip: TooltipController<unknown>;
    reason: PopoverController<string>;
};

export const sharedTipsKey: InjectionKey<SharedTips> = Symbol('shared-tips');

// Call at setup's top level, never inside a computed (a composable that subscribes throws there).
export const useSharedTips = (): SharedTips | undefined => inject(sharedTipsKey);
