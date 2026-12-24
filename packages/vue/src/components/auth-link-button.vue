<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { AUTH_LINK_SECONDARY } from '@/components/auth-link';
import Button from '@/components/patterns/button.vue';
import { cn } from '@/lib/cn';

// A quiet way on that acts rather than visits, on a line of its own under an auth form.
const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <Button type="button" :class="cn(AUTH_LINK_SECONDARY, className)">
        <slot />
    </Button>
</template>
