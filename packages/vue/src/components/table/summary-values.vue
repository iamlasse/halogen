<script setup lang="ts">
import Skeleton from '@/components/ui/skeleton.vue';

// What one column sums to, each measure with its label; a bar while the page has not brought the values.
defineProps<{
    values: { kind: string; label: string; value: string }[];
    loading: boolean;
}>();
</script>

<template>
    <div v-for="{ kind, label, value } in values" :key="kind" class="flex flex-col">
        <span class="text-xs font-normal text-muted-foreground">{{ label }}</span>
        <span class="tabular-nums">
            <template v-if="!loading">{{ value }}</template>
            <Skeleton v-else aria-hidden="true" class="inline-block h-4 w-16 align-middle motion-reduce:animate-none" />
        </span>
    </div>
</template>
