<script lang="ts">
import type { VNode } from 'vue';

// The "More" menu's item that does what the control does, once the row has no room for the control.
export type ToolbarItem = {
    key: string;
    // The control, drawn afresh on each render.
    control: () => VNode;
    menuItem: () => VNode;
};

// `reserve` keeps room for the "More" button once some control doesn't fit. `available` is a whole number of pixels,
// which a row as wide as its controls can round below them.
export function fittingCount(widths: number[], available: number, gap: number, reserve: number): number {
    const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1);
    if (total < available + 1) return widths.length;
    // A permanent menu has already taken its gap out of the available width.
    let used = reserve || -gap;
    let count = 0;
    for (const width of widths) {
        if (used + gap + width > available) break;
        used += gap + width;
        count++;
    }
    return count;
}
</script>

<script setup lang="ts">
import { EllipsisIcon } from '@lucide/vue';
import { computed, ref, watchPostEffect } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import DropdownMenu from '@/components/ui/dropdown-menu/dropdown-menu.vue';
import DropdownMenuContent from '@/components/ui/dropdown-menu/dropdown-menu-content.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/dropdown-menu-trigger.vue';

const {
    items,
    primary,
    menuEnd,
    size = 'md',
    isFolded = false,
    class: className,
} = defineProps<{
    items: ToolbarItem[];
    // Ends the row after the "More" button and never leaves it, as a page's primary action.
    primary?: () => VNode;
    // The "More" menu always ends with these, apart from the rest, as a page's destructive actions.
    menuEnd?: () => VNode;
    label?: string;
    // The "More" button's, a small ghost one where the row's controls are, as in the selection bar.
    size?: 'sm' | 'md';
    // Keeps every item in the "More" menu, whatever the row's room.
    isFolded?: boolean;
    class?: string;
}>();

const t = useTranslator();
const row = ref<HTMLElement>();
const fitting = ref(items.length);
const shown = computed(() => (isFolded ? 0 : fitting.value));
const alwaysMore = computed(() => !!menuEnd);
const hasPrimary = computed(() => !!primary);
// Callers build the items as they render. Another set of controls is measured at once, and the observer sees a
// control that changes its width.
const keys = computed(() => items.map((item) => item.key).join('\n'));

watchPostEffect((onCleanup) => {
    const element = row.value;
    // The flags that a re-measure follows, beside the items' keys.
    void keys.value;
    void hasPrimary.value;
    void alwaysMore.value;
    if (!element) return;
    const width = (selector: string) =>
        element.querySelector<HTMLElement>(`:scope > ${selector}`)?.getBoundingClientRect().width ?? 0;
    const measure = () => {
        const controls = [...element.querySelectorAll<HTMLElement>(':scope > [data-toolbar-item]')];
        const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
        const widths = controls.map((control) => control.getBoundingClientRect().width);
        const more = width('[data-toolbar-more]');
        const fixed =
            (hasPrimary.value ? width('[data-toolbar-primary]') + gap : 0) + (alwaysMore.value ? more + gap : 0);
        fitting.value = fittingCount(widths, element.clientWidth - fixed, gap, alwaysMore.value ? 0 : more);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    measure();
    onCleanup(() => observer.disconnect());
});

const overflow = computed(() => items.slice(shown.value));
const hasMenu = computed(() => overflow.value.length > 0 || alwaysMore.value);
</script>

<template>
    <!-- A control out of the row stays in it, hidden and inert, so that it is measured again when room comes back. -->
    <div ref="row" role="group" :aria-label="label" :class="cn('overflow-toolbar', className)">
        <div
            v-for="(item, index) in items"
            :key="item.key"
            data-toolbar-item=""
            :data-overflow="index >= shown ? '' : undefined"
            :inert="index >= shown ? true : undefined"
            class="flex shrink-0"
        >
            <component :is="item.control()" />
        </div>
        <div data-toolbar-more="" :data-overflow="hasMenu ? undefined : ''" :inert="!hasMenu">
            <DropdownMenu>
                <DropdownMenuTrigger>
                    <template #render="{ props: triggerProps }">
                        <!-- Both sizes are outlined on the card, as a row's other outlined controls are: the registry's
                             outline button on the control's surface. -->
                        <Button
                            v-bind="triggerProps"
                            variant="outline"
                            :size="size === 'sm' ? 'icon-sm' : 'icon'"
                            :class="
                                size === 'sm'
                                    ? cn('relative hit-area size-control-sm', controlSurface)
                                    : cn('relative hit-area size-control', controlSurface)
                            "
                            :aria-label="t('actions.more')"
                        >
                            <EllipsisIcon aria-hidden="true" />
                        </Button>
                    </template>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" class="w-max!">
                    <template v-for="item in overflow" :key="item.key">
                        <component :is="item.menuItem()" />
                    </template>
                    <template v-if="menuEnd">
                        <DropdownMenuSeparator v-if="overflow.length > 0" />
                        <component :is="menuEnd()" />
                    </template>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
        <div v-if="primary" data-toolbar-primary="">
            <component :is="primary()" />
        </div>
    </div>
</template>
