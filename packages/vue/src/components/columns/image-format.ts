import type { ImageColumn } from '@halogenhq/core';

// In pixels.
export const OVERLAP = 8;
export const RING = 2;

// How an image column or entry shows its values.
export type ImageFormat = Pick<
    ImageColumn,
    | 'alt'
    | 'decorative'
    | 'circular'
    | 'size'
    | 'defaultUrl'
    | 'stacked'
    | 'limit'
    | 'imageWidth'
    | 'square'
    | 'ring'
    | 'overlap'
    | 'wrap'
>;
