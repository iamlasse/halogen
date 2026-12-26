<script setup lang="ts">
// A cell's control, with the error of its last write under it.
const { error } = defineProps<{ error?: string }>();
</script>

<template>
    <span class="inline-flex flex-col gap-1">
        <slot />
        <span v-if="error" role="alert" class="text-xs text-danger">{{ error }}</span>
    </span>
</template>
