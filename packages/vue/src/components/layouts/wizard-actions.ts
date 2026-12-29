import { isBuiltin, isLayout, type Component } from '@halogenhq/core';
import { inject, provide, type InjectionKey, type VNode } from 'vue';

// The wizard shows the form's `submit` buttons on its last step, in place of "Next", and its `cancel` button on every
// step. A form that isn't the page's, such as an action's modal, sets `local`: its wizard keeps the open step to
// itself rather than in the URL.
export type WizardActions = {
    submit: (label?: string) => VNode;
    cancel: VNode;
    local?: boolean;
};

export const wizardActionsKey: InjectionKey<WizardActions> = Symbol('wizard-actions');

export function provideWizardActions(value: WizardActions) {
    provide(wizardActionsKey, value);
}

export function useWizardActions(): WizardActions | undefined {
    return inject(wizardActionsKey);
}

// Whether a wizard shows the form's buttons, inside layouts or not.
export function hasWizard(components: Component[]): boolean {
    return components.some(
        (component) =>
            isBuiltin(component) &&
            isLayout(component) &&
            (component.component === 'Wizard' || hasWizard(component.children ?? [])),
    );
}
