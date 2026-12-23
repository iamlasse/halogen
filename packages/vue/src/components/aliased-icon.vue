<script setup lang="ts">
import type { Icon as IconName, IconAlias } from '@halogenhq/core';
import type { Component, HTMLAttributes } from 'vue';
import { computed } from 'vue';
import Icon from '@/components/icon.vue';
import { usePanel } from '@/lib/panel-context';

const {
    alias,
    fallback,
    class: className,
} = defineProps<{
    alias: IconAlias;
    // The lucide icon that draws where the panel's `icons` gives the place none.
    fallback: Component;
    class?: HTMLAttributes['class'];
}>();

const panel = usePanel();
const name = computed(() => panel.value.icons?.[alias] as IconName | undefined);
</script>

<template>
    <Icon v-if="name" :name="name" :class="className" />
    <component :is="fallback" v-else :class="className" />
</template>
