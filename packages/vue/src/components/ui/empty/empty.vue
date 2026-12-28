<script setup lang="ts">
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <div
        data-slot="empty"
        :class="
            cn(
                'flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance',
                className,
            )
        "
    >
        <slot />
    </div>
</template>
