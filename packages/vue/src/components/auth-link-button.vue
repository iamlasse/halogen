<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button';
import type { HTMLAttributes } from 'vue';
import { AUTH_LINK_SECONDARY } from '@/components/auth-link';
import { cn } from '@/lib/cn';

// A quiet way on that acts rather than visits, on a line of its own under an auth form. It is the bare button, which
// draws none of the registry's looks: the link's own classes style it, as they do in react.
const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <Button type="button" :class="cn(AUTH_LINK_SECONDARY, className)">
        <slot />
    </Button>
</template>
