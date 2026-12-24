<script setup lang="ts">
import type { ImageEntry } from '@halogenhq/core';
import ImageValue from '@/components/columns/image-value.vue';

// The images of a record's value, at the entry's size.
const { component, value } = defineProps<{ component: ImageEntry; value: unknown }>();
</script>

<template>
    <div class="flex text-sm">
        <ImageValue :format="component" :value :size="128" :placeholder="component.placeholder" />
    </div>
</template>
