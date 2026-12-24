<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import type { HTMLAttributes } from 'vue';
import { AUTH_LINK_SECONDARY } from '@/components/auth-link';
import { cn } from '@/lib/cn';

// A quiet link on a line of its own under an auth form.
const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <Link :class="cn(AUTH_LINK_SECONDARY, className)">
        <slot />
    </Link>
</template>
