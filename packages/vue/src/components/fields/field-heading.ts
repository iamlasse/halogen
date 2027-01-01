import type { FieldBase } from '@halogenhq/core';

export function hasHelperText(component: FieldBase) {
    return !!(component.helperText || component.helperTextHtml);
}

export function hasHint(component: FieldBase) {
    return !!(component.hint || component.hintHtml || component.hintIcon);
}
