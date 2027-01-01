<script setup lang="ts">
defineProps<{ id: string; offset: { name: string; offset: string } }>();
</script>

<template>
    <span :id :title="offset.name" class="shrink-0 text-sm whitespace-nowrap text-muted-foreground">
        {{ offset.offset }}
    </span>
</template>
