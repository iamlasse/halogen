<script setup lang="ts">
import { flexRow } from '@halogenhq/core/flex';
import type { Flex } from '@halogenhq/core';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

const { component, class: className } = defineProps<{
    component: Flex;
    class?: HTMLAttributes['class'];
}>();

// The row's pieces — the direction, and which side a component whose `grow` is `false` takes — live in core, which
// every renderer shares.
</script>

<template>
    <div data-slot="flex-container" class="@container">
        <div data-slot="flex" :class="cn('flex flex-col gap-sections', flexRow(component), className)">
            <slot />
        </div>
    </div>
</template>
