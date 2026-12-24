<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import ToggleGroupItem from '@/components/ui/toggle-group/toggle-group-item.vue';

const { value, class: className } = defineProps<{
    value: string;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <ToggleGroupItem
        :value="value"
        :class="
            cn(
                'h-control flex-1 border-border aria-pressed:bg-accent data-pressed:selected-segment',
                // A segment's tooltip follows it in the group, so the last button isn't the last child.
                'group-data-horizontal/toggle-group:data-[spacing=0]:last-of-type:rounded-e-lg',
                className,
            )
        "
    >
        <slot />
    </ToggleGroupItem>
</template>
