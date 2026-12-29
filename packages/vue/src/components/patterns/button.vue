<script lang="ts">
import { colorClass } from '@halogenhq/core';

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

const GHOST = 'hover:bg-accent aria-expanded:bg-accent dark:hover:bg-accent';

// It takes the field's surface, over the registry's page grey and grey slab, and the foreground for its label, which
// the registry leaves to the text around it. It acts and holds no value, so dark mode draws its hairline as light mode
// does, where the registry gives it a field's edge.
const OUTLINE = `bg-card text-foreground dark:border-border dark:bg-transparent dark:focus-visible:border-ring dark:aria-expanded:bg-accent ${GHOST}`;

const VARIANTS = {
    primary: { registry: 'default', className: colorClass('primary', 'solid') },
    outline: { registry: 'outline', className: OUTLINE },
    ghost: { registry: 'ghost', className: GHOST },
    danger: { registry: 'default', className: colorClass('danger', 'solid') },
    link: { registry: 'link', className: 'link-underline h-auto p-0 text-primary-text' },
} as const;

const TINTED = { registry: 'destructive', className: undefined } as const;

// The density's token beside the registry's size wins in the stylesheet, so a button follows the density and a coarse
// pointer as the controls beside it do. The smallest has no token: its hit area reaches the pointer's target.
const SIZES = {
    xs: { label: 'xs', icon: 'icon-xs', height: undefined, square: undefined },
    sm: { label: 'sm', icon: 'icon-sm', height: 'h-control-sm', square: 'size-control-sm' },
    md: { label: 'default', icon: 'icon', height: 'h-control', square: 'size-control' },
    lg: { label: 'lg', icon: 'icon-lg', height: 'h-control-lg', square: 'size-control-lg' },
} as const;
</script>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';
import Button from '@/components/ui/button.vue';
import Spinner from '@/components/patterns/spinner.vue';
import { cn } from '@/lib/cn';

const {
    variant = 'primary',
    size = 'md',
    iconOnly = false,
    tinted = false,
    pending,
    disabled,
    type,
    class: className,
} = defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    // Whether the button is a square around its icon, which `aria-label` names.
    iconOnly?: boolean;
    // Whether a danger button only opens the step that destroys, so it takes the tint and leaves the solid to that
    // step.
    tinted?: boolean;
    // Whether what the button started still runs. It is disabled then, and keeps its focus, its width and its name.
    pending?: boolean;
    disabled?: boolean;
    // A form's button that does not submit it says so; a bare button submits its form.
    type?: 'button' | 'submit' | 'reset';
    class?: HTMLAttributes['class'];
}>();

const look = computed(() => (variant === 'danger' && tinted ? TINTED : VARIANTS[variant]));
const box = computed(() => SIZES[size]);
// A small ghost button sits inside a bar, a heading or a card, whose room it keeps on a coarse pointer too: its hit
// area reaches the target. One in a row of controls sets `h-control-sm`. The registry's size sets the text at every
// size, as react's button does: a small one reads at 12.8 px.
const height = computed(() =>
    variant === 'ghost' && size === 'sm' ? undefined : iconOnly ? box.value.square : box.value.height,
);
</script>

<template>
    <Button
        :variant="look.registry"
        :size="iconOnly ? box.icon : box.label"
        :type="type"
        :class="cn(height, look.className, className)"
        :disabled="pending || disabled"
        :focusable-when-disabled="pending"
        :aria-busy="pending || undefined"
    >
        <!-- A `render` slot draws the button as another element, such as a link that leaves the application, with the
             button's own look and attributes handed to it. -->
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope ?? {}" />
        </template>
        <!-- The label stays in place under the spinner, unseen, so the button keeps its width and its accessible
        name. Only a button that is pending draws that place: a trigger's props pass `pending` as false, and a span
        around its label would be a node react's button doesn't have. -->
        <template v-if="!pending">
            <slot />
        </template>
        <template v-else>
            <Spinner v-if="pending" class="absolute inset-0 m-auto" />
            <span :class="cn('inline-flex items-center gap-inherit', pending && 'opacity-0')">
                <slot />
            </span>
        </template>
    </Button>
</template>
