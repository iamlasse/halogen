<script setup lang="ts">
import { colorClass } from '@halogenhq/core';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@lucide/vue';
import type { Color } from '@halogenhq/core';
import type { Component } from 'vue';
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

// A message across its region in its tone's surface, with its icon, title and text, and its actions at the end. A
// warning or a danger banner is an alert, which a screen reader reads as it appears; the others are a status.
export type BannerTone = 'info' | 'success' | 'warning' | 'danger';

const {
    tone = 'info',
    title,
    class: className,
} = defineProps<{
    tone?: BannerTone;
    title?: string;
    class?: HTMLAttributes['class'];
}>();

const slots = defineSlots<{ default?: () => unknown; actions?: () => unknown }>();

const TONES: Record<BannerTone, { color: Color; icon: Component }> = {
    info: { color: 'info', icon: InfoIcon },
    success: { color: 'success', icon: CircleCheckIcon },
    warning: { color: 'warning', icon: TriangleAlertIcon },
    danger: { color: 'danger', icon: CircleAlertIcon },
};

const drawn = computed(() => TONES[tone]);
</script>

<template>
    <div
        :role="tone === 'warning' || tone === 'danger' ? 'alert' : 'status'"
        :data-tone="tone"
        :class="cn('status-banner', colorClass(drawn.color, 'surface'), className)"
    >
        <component :is="drawn.icon" aria-hidden="true" />
        <div class="min-w-0">
            <p v-if="title" class="font-medium">{{ title }}</p>
            <slot />
        </div>
        <div v-if="slots.actions" data-banner-actions="">
            <slot name="actions" />
        </div>
    </div>
</template>
