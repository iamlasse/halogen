<script setup lang="ts">
import Skeleton from '@/components/ui/skeleton.vue';
import { useTranslator } from '@/lib/i18n';

// The rows that stand in for a lazy section's entries while they load.
const { label } = defineProps<{ label: string }>();

const t = useTranslator();
</script>

<template>
    <div class="flex flex-col gap-3" aria-busy="true">
        <span class="sr-only">{{ t('infolists.loading', { label }) }}</span>
        <Skeleton v-for="row in 3" :key="row" aria-hidden="true" class="h-5 w-full" />
    </div>
</template>
