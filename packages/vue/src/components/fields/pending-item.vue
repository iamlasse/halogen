<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import Thumbnail from '@/components/fields/file-thumbnail.vue';

// A file that waits for the image editor, uploads or failed to. The default slot carries its progress or its error,
// and the `action` slot its controls, such as the cancel and the editor's.
const {
    name,
    layout,
    class: className,
} = defineProps<{ name: string; layout: string; class?: HTMLAttributes['class'] }>();
</script>

<template>
    <li
        :class="
            cn(
                'flex items-center gap-3 rounded-md border bg-background p-2',
                layout === 'grid' && 'min-w-0 flex-col items-stretch',
                className,
            )
        "
    >
        <Thumbnail v-if="layout === 'grid'" class="aspect-square size-auto w-full" />
        <Thumbnail v-else :class="cn(layout === 'avatar' && 'size-24 rounded-full')" />
        <div class="flex min-w-0 flex-1 items-center gap-1">
            <div class="flex min-w-0 flex-1 flex-col gap-1">
                <span class="truncate text-sm">{{ name }}</span>
                <slot />
            </div>
            <slot name="action" />
        </div>
    </li>
</template>
