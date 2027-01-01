<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import StatusBadge from '@/components/patterns/status-badge.vue';
import { useTranslator } from '@/lib/i18n';

// One factor of the section: its icon stays beside the name at every width, and its buttons go under the text on a
// phone. The slot holds the buttons; the `details` slot what the factor adds under its description.
defineProps<{
    title: string;
    description?: string;
    // Whether the factor is on, which its badge says. Unset draws none: an absent boolean prop in Vue is false rather
    // than undefined, so the states are named.
    state?: 'on' | 'off';
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();
</script>

<template>
    <div class="flex items-start gap-3 py-4 first:pt-0 last:pb-0" :class="$props.class">
        <span class="mt-0.5 text-muted-foreground" aria-hidden="true">
            <slot name="icon" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start">
            <div class="flex min-w-0 flex-1 flex-col gap-1">
                <div class="flex items-center gap-2">
                    <span class="text-sm font-medium">{{ title }}</span>
                    <StatusBadge v-if="state" :color="state === 'on' ? 'success' : 'gray'">
                        {{ t(state === 'on' ? 'auth.multi_factor.on' : 'auth.multi_factor.off') }}
                    </StatusBadge>
                </div>
                <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
                <slot name="details" />
            </div>
            <div class="flex flex-wrap gap-2">
                <slot />
            </div>
        </div>
    </div>
</template>
