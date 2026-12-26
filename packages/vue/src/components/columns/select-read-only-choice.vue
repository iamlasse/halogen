<script setup lang="ts">
// A cell that the user can't change reads as its choice, not as a select that does nothing.
const { label } = defineProps<{ label: string }>();
</script>

<template>
    <span class="block truncate">{{ label }}</span>
</template>
