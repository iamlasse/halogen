<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import Separator from '@/components/ui/separator.vue';
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();

const classes = '-my-2 flex h-5 items-center text-sm group-data-[variant=outline]/field-group:-mb-2';
const contentClasses = 'px-2 text-center text-muted-foreground';
</script>

<template>
    <div data-slot="field-separator" :data-content="!!$slots.default" :class="cn(classes, className)">
        <Separator class="flex-1" />
        <span v-if="$slots.default" :class="contentClasses" data-slot="field-separator-content">
            <slot />
        </span>
        <Separator v-if="$slots.default" aria-hidden="true" class="flex-1" />
    </div>
</template>
