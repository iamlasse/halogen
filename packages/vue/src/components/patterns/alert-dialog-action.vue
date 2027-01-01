<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import Button, { type ButtonVariant } from '@/components/patterns/button.vue';
import { cn } from '@/lib/cn';

const {
    variant = 'primary',
    pending = false,
    class: className,
} = defineProps<{
    variant?: ButtonVariant;
    // While the action runs, its place holds: disabled but focusable, under the spinner.
    pending?: boolean;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <Button :variant="variant" :pending="pending" :class="cn(className)" data-slot="alert-dialog-action">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </Button>
</template>
