<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { parts } from '@/components/fields/sortable';
import { cn } from '@/lib/cn';

const { value, class: className } = defineProps<{
    value: string;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <!-- `render` draws the item as another element, such as a table's row. -->
    <parts.Item
        v-bind="$attrs"
        :value
        :class="
            cn(
                'data-dragging:relative data-dragging:z-10 data-dragging:translate-x-(--drag-x) data-dragging:translate-y-(--drag-y) data-dragging:shadow-lg data-moving:outline-2 data-moving:outline-offset-2 data-moving:outline-ring',
                className,
            )
        "
    >
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </parts.Item>
</template>
