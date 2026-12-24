import { flexItem, flexRow, type Flex } from '@halogenhq/core/flex';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

// The row's pieces live in core (`@halogenhq/core/flex`), which every renderer shares.

// A row once its own container is as wide as its `from` size, or always without one, so that a main column and an aside
// sit side by side only where the region holds both.
export function FlexLayout({ component, className, ...props }: ComponentProps<'div'> & { component: Flex }) {
    return (
        <div data-slot="flex-container" className="@container">
            <div
                data-slot="flex"
                className={cn('flex flex-col gap-sections', flexRow(component.from), className)}
                {...props}
            />
        </div>
    );
}

export { flexItem };
