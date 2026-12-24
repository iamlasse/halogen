<script setup lang="ts">
import type { IconEntry } from '@halogenhq/core';
import { computed } from 'vue';
import IconValue from '@/components/columns/icon-value.vue';
import type { IconFormat } from '@/components/columns/icon-format';
import { cn } from '@/lib/cn';

// The icons of a record's value, one or a list, each naming itself or its value.
const { component, value } = defineProps<{ component: IconEntry; value: unknown }>();

const format = computed(() => ({ ...component, size: component.size ?? 'lg', labelBooleans: true }) as IconFormat);
</script>

<template>
    <div
        v-if="Array.isArray(value) && !component.boolean && value.length"
        :class="cn('flex items-center gap-2 text-sm text-foreground', component.wrap && 'flex-wrap')"
    >
        <IconValue v-for="(item, index) in value" :key="index" :format="format" :value="item" />
    </div>
    <div v-else class="flex text-sm text-foreground">
        <IconValue :format="format" :value="value" :placeholder="component.placeholder" />
    </div>
</template>
