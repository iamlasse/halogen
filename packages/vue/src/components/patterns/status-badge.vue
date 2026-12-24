<script setup lang="ts">
import { colorClass, type Color } from '@halogenhq/core';
import type { Component, HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

const {
    color = 'gray',
    icon,
    class: className,
} = defineProps<{
    color?: Color;
    icon?: Component;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <!-- A span with core's pattern rather than the registry's pill badge, whose radius the pattern can't win over. -->
    <span
        data-halogen-badge=""
        :data-halogen-color="color"
        :class="cn('status-badge', colorClass(color, 'subtle'), className)"
    >
        <component :is="icon" v-if="icon" aria-hidden="true" />
        <span data-status-badge-label=""><slot /></span>
    </span>
</template>
