<script setup lang="ts">
import { initials, type Panel } from '@halogenhq/core';
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

// The host's brand at the head of an auth card: its logo, whose dark variant the dark surface takes, or the brand's
// initials when it gave none. Hidden from assistive technology, as the name beside it says what its initials do.
const {
    panel,
    monogram = false,
    class: className,
} = defineProps<{
    panel: Panel;
    monogram?: boolean;
    class?: HTMLAttributes['class'];
}>();

const style = computed(() => ({ height: panel.brandLogoHeight ?? '1.5rem' }));
const dark = computed(() => panel.darkModeBrandLogo);
</script>

<template>
    <template v-if="!monogram">
        <img
            v-if="panel.brandLogo"
            :src="panel.brandLogo"
            :alt="panel.brandName"
            :style="style"
            :class="cn('w-auto', dark && 'dark:hidden', className)"
        />
        <img
            v-if="dark"
            :src="dark"
            :alt="panel.brandName"
            :style="style"
            :class="cn('hidden w-auto dark:block', className)"
        />
    </template>
    <span
        v-else
        aria-hidden="true"
        :class="
            cn(
                'grid size-6 shrink-0 place-items-center rounded-lg bg-foreground text-small font-semibold tracking-tight text-card',
                className,
            )
        "
    >
        {{ initials(panel.brandName) }}
    </span>
</template>
