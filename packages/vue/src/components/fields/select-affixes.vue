<script setup lang="ts">
import type { Select } from '@halogenhq/core';
import Icon from '@/components/icon.vue';

const { component } = defineProps<{ component: Select }>();

const shows = !!(component.prefix || component.suffix || component.prefixIcon || component.suffixIcon);
</script>

<!-- The prefix and the suffix aren't part of the select's value. -->
<template>
    <div v-if="shows" class="flex items-center gap-2">
        <span
            v-if="component.prefix || component.prefixIcon"
            class="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground"
        >
            {{ component.prefix }}
            <Icon v-if="component.prefixIcon" :name="component.prefixIcon" aria-hidden="true" class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
            <slot />
        </div>
        <span
            v-if="component.suffix || component.suffixIcon"
            class="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground"
        >
            <Icon v-if="component.suffixIcon" :name="component.suffixIcon" aria-hidden="true" class="size-4" />
            {{ component.suffix }}
        </span>
    </div>
    <slot v-else />
</template>
