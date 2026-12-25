<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { controlState } from '@/components/fields/control-state';
import { isLocked, type Choice } from '@/components/fields/select';
import SelectTrigger from '@/components/ui/select/select-trigger.vue';
import { cn } from '@/lib/cn';

// A read-only or disabled select reads as text: its state's edge and no chevron, which offers nothing to open.
const { choice, class: className } = defineProps<{ choice: Choice; class?: HTMLAttributes['class'] }>();
</script>

<template>
    <SelectTrigger
        :id="choice.id"
        :aria-invalid="choice.invalid"
        :aria-describedby="choice.describedBy"
        :class="
            cn(
                // The input's text size on a phone, where a smaller one would zoom the page on focus.
                'w-full data-[size=default]:h-control max-md:text-base dark:hover:bg-transparent',
                controlState(choice),
                isLocked(choice) && '[&>svg:last-child]:hidden',
                className,
            )
        "
        @blur="choice.onBlur"
    >
        <slot />
    </SelectTrigger>
</template>
