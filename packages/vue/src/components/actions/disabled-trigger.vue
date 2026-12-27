<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { mergeProps } from 'vue';
import ActionButton from '@/components/patterns/action-button.vue';
import Reason from '@/components/patterns/reason.vue';
import { cn } from '@/lib/cn';

// A trigger the user may not use: it stays focusable and says why.
const { button, reason, container } = defineProps<{
    // How the button looks.
    button: {
        view?: 'button' | 'link' | 'iconButton' | 'badge';
        size?: 'xs' | 'sm' | 'md' | 'lg';
        color?: string;
        outlined?: boolean;
        joined?: boolean;
        inline?: boolean;
        hint?: boolean;
        class?: HTMLAttributes['class'];
    };
    reason: string;
    container?: HTMLElement | null;
}>();
</script>

<template>
    <Reason :text="reason" :container="container">
        <template #default="{ props }">
            <ActionButton
                v-bind="mergeProps(button, props)"
                aria-disabled="true"
                :class="cn(button.class, 'cursor-not-allowed opacity-50')"
            >
                <slot />
            </ActionButton>
        </template>
    </Reason>
</template>
