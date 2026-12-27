<script lang="ts">
import { colorClass, type ActionSize, type ActionView, type Color } from '@halogenhq/core';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

export type ActionButtonProps = {
    // How the action shows: a button, a link, its icon alone or a badge.
    view?: ActionView;
    size?: ActionSize;
    // The schema colour, which fills a button and colours the text of the other views.
    color?: Color;
    // Whether a coloured button keeps the neutral surface and draws its colour as an outline.
    outlined?: boolean;
    // Whether it is one of a joined group's buttons, whose seams take the group's neutral outline.
    joined?: boolean;
    // Whether it sits in a line of text, as a record's card or an entry's suffix, whose height it keeps.
    inline?: boolean;
    // Whether it sits in a field's hint, whose line of text a link joins as a link.
    hint?: boolean;
    class?: HTMLAttributes['class'];
};

type Drawn = {
    variant: 'primary' | 'outline' | 'ghost' | 'link';
    size?: 'xs' | 'sm' | 'md' | 'lg';
    iconOnly?: boolean;
    className?: string;
    'data-halogen-button': 'solid' | 'outline' | 'link' | 'icon' | 'badge';
    'data-halogen-color': Color | undefined;
};

// A link and an icon button are neutral ghost buttons unless the action gives them a color, which then colors their
// text: color marks what means something, as danger does, rather than every row's action. A joined icon button keeps
// the group's neutral outline, since outlines in two colours meet at its seam. A button in a line of text keeps that
// high with a row's small text and glyph, and its hit area takes the pointer's target.
function drawn(
    view: ActionView,
    actionSize: ActionSize,
    color: Color | undefined,
    outlined: boolean,
    { joined = false, inline = false, hint = false }: Pick<ActionButtonProps, 'joined' | 'inline' | 'hint'>,
): Drawn {
    const line = inline || hint;
    const size = line ? 'sm' : actionSize;
    const shared = cn('data-disabled:cursor-not-allowed data-disabled:opacity-50', line && 'relative hit-area');
    const hooks = { 'data-halogen-color': color };
    switch (view) {
        case 'button':
            return {
                variant: color && !outlined ? 'primary' : 'outline',
                size,
                className: cn(line && 'h-6', color && colorClass(color, outlined ? 'outline' : 'solid'), shared),
                'data-halogen-button': color && !outlined ? 'solid' : 'outline',
                ...hooks,
            };
        case 'link':
            if (hint)
                return {
                    variant: 'link',
                    className: cn(colorClass(color ?? 'primary', 'text'), shared),
                    'data-halogen-button': 'link',
                    ...hooks,
                };
            return {
                variant: 'ghost',
                size,
                className: cn(
                    line ? 'h-6' : size === 'sm' && 'h-control-sm',
                    color && colorClass(color, 'text'),
                    shared,
                ),
                'data-halogen-button': 'link',
                ...hooks,
            };
        case 'iconButton':
            return {
                variant: joined ? 'outline' : 'ghost',
                size,
                iconOnly: true,
                className: cn(
                    line ? 'size-6' : size === 'sm' && 'size-control-sm',
                    color && colorClass(color, 'text'),
                    shared,
                ),
                'data-halogen-button': 'icon',
                ...hooks,
            };
        case 'badge':
            return {
                variant: 'ghost',
                size: 'xs',
                className: cn(
                    'h-5 rounded-sm px-1.5 hover:bg-(--tone-subtle) hover:ring-1 hover:ring-current/30 aria-expanded:bg-(--tone-subtle) aria-expanded:ring-1 dark:hover:bg-(--tone-subtle)',
                    colorClass(color ?? 'gray', 'subtle'),
                    outlined && 'border-current bg-card',
                    shared,
                ),
                'data-halogen-button': 'badge',
                'data-halogen-color': color ?? 'gray',
            };
    }
}
</script>

<script setup lang="ts">
import PatternButton from '@/components/patterns/button.vue';
import { computed, useAttrs } from 'vue';
import { useTranslator } from '@/lib/i18n';

const {
    view = 'button',
    size = 'sm',
    color,
    outlined = false,
    joined = false,
    inline = false,
    hint = false,
    class: className,
} = defineProps<ActionButtonProps>();

const attrs = useAttrs();
const t = useTranslator();

const style = computed(() => drawn(view, size, color, outlined, { joined, inline, hint }));
const hooks = computed(() => style.value as Record<string, unknown>);
// Everything but what the trigger hands over here rides through to the pattern button.
const own = [
    'view',
    'size',
    'color',
    'outlined',
    'joined',
    'inline',
    'hint',
    'class',
    'data-halogen-button',
    'data-halogen-color',
];
const rest = computed(() => Object.fromEntries(Object.entries(attrs).filter(([name]) => !own.includes(name))));
</script>

<!-- An action's trigger as a button, as the panel draws every action that isn't a menu item: its view, size and schema
     colour through the colour map's roles, its frozen CSS hooks, and its pending state worded in the panel's language. -->
<template>
    <PatternButton
        v-bind="rest"
        :variant="style.variant"
        :size="style.size ?? 'md'"
        :icon-only="style.iconOnly ?? false"
        :data-halogen-button="style['data-halogen-button']"
        :data-halogen-color="hooks['data-halogen-color'] as string | undefined"
        :pending-announcement="t('controls.pending')"
        :class="cn(style.className, className)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PatternButton>
</template>
