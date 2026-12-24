import type { IconColumn, IconSize } from '@halogenhq/core';

// The contract's scale: 12, 16, 18, 20, 24 and 32 pixels.
export const SIZES: Record<IconSize, string> = {
    xs: 'size-3',
    sm: 'size-4',
    md: 'size-4.5',
    lg: 'size-5',
    xl: 'size-6',
    '2xl': 'size-8',
};

// How an icon column or entry shows its value.
export type IconFormat = Pick<
    IconColumn,
    | 'boolean'
    | 'trueIcon'
    | 'falseIcon'
    | 'trueColor'
    | 'falseColor'
    | 'icons'
    | 'colors'
    | 'labels'
    | 'iconOnly'
    | 'size'
> & { labelBooleans?: boolean };
