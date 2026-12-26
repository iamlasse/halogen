<script setup lang="ts">
import { type ActionGroup, type DropdownPlacement, type Width } from '@halogenhq/core';
import { computed, type HTMLAttributes } from 'vue';
import DropdownMenuContent from '@/components/ui/dropdown-menu/dropdown-menu-content.vue';
import { cn } from '@/lib/cn';

const WIDTHS: Record<Width, string> = {
    sm: 'w-sm!',
    md: 'w-md!',
    lg: 'w-lg!',
    xl: 'w-xl!',
    '2xl': 'w-2xl!',
    '3xl': 'w-3xl!',
    '4xl': 'w-4xl!',
    '5xl': 'w-5xl!',
    '6xl': 'w-6xl!',
    '7xl': 'w-7xl!',
    full: 'w-(--available-width)!',
};

const position = (placement: DropdownPlacement | null | undefined) => {
    const [side, align = 'center'] = (placement ?? 'bottom-end').split('-') as [
        'top' | 'bottom' | 'left' | 'right',
        'start' | 'end' | 'center' | undefined,
    ];
    return { side, align };
};

// A group's menu: as wide as its longest label, rather than as its trigger, unless the group sets its width, and
// aligned at the start, whatever the place it opens from aligns, so its sections' labels line up with their items.
const { group, class: className } = defineProps<{ group: ActionGroup; class?: HTMLAttributes['class'] }>();

const place = computed(() => position(group.dropdownPlacement));
</script>

<template>
    <DropdownMenuContent
        :side="place.side"
        :align="place.align"
        :class="cn('text-start', group.dropdownWidth ? WIDTHS[group.dropdownWidth] : 'w-max!', className)"
        :style="group.maxHeight ? { maxHeight: `min(${group.maxHeight}px, var(--available-height))` } : undefined"
    >
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </DropdownMenuContent>
</template>
