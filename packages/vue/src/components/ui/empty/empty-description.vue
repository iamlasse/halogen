<script setup lang="ts">
import { cn } from '@/lib/cn';

const { class: className } = defineProps<{ class?: string }>();
</script>

<template>
    <div
        data-slot="empty-description"
        :class="
            cn(
                'text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
                className,
            )
        "
    >
        <slot />
    </div>
</template>
