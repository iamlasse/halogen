import {
    fieldState,
    isBuiltin,
    isContent,
    isCustomField,
    isEntry,
    isLayout,
    isRelated,
    shownComponents,
    shownFields,
    type Component,
    type FormSnapshot,
    type FormValues,
    type LayoutComponent,
    type Operation,
} from '@halogenhq/core';

// The fields that show, by name, in the form's order.
export function fieldNames(components: Component[], operation: Operation): string[] {
    return shownFields(components, operation).map(({ name }) => name);
}

// Over the values that the form submits.
export function isHiddenByConditions(component: LayoutComponent, values: FormValues) {
    return 'visibleWhen' in component || 'hiddenWhen' in component ? fieldState(component, values).hidden : false;
}

// A layout every one of whose components hides is hidden too, so that no empty layout shows.
export function isHidden(component: Component, form: FormSnapshot, operation: Operation): boolean {
    const { states, submitted } = form;
    if (isCustomField(component)) return states.get(component.name)?.hidden ?? false;
    if (isBuiltin(component) && isRelated(component)) {
        return states.get(component.relationship.name)?.hidden ?? false;
    }
    if (isBuiltin(component) && isLayout(component)) {
        if (isHiddenByConditions(component, submitted)) return true;
        const children = shownComponents(component.children, operation);
        return component.children.length > 0 && children.every((child) => isHidden(child, form, operation));
    }
    if (!isBuiltin(component) || isEntry(component)) return false;
    if (isContent(component)) return isHiddenByConditions(component as never, submitted);
    if (component.component === 'Hidden') return true;
    return states.get(component.name)?.hidden ?? false;
}
