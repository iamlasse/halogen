<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import Button, { type ButtonVariant } from '@/components/patterns/button.vue';
import { cn } from '@/lib/cn';

const { variant = 'primary', class: className } = defineProps<{
    variant?: ButtonVariant;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <Button :variant="variant" :class="cn(className)" data-slot="alert-dialog-action">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </Button>
</template>
