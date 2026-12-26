<script setup lang="ts">
import { ComboboxTrigger } from '@ui-sdk/vue/combobox';
import { ChevronDownIcon } from '@lucide/vue';
import { useId, type HTMLAttributes } from 'vue';
import { fieldSurface } from '@/components/fields/control-state';
import { buttonVariants } from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';

// The column names the button. Its current choice describes it, so a change of value doesn't rename the control.
const {
    label,
    value,
    invalid,
    class: className,
} = defineProps<{
    label: string;
    value: string;
    invalid: boolean;
    class?: HTMLAttributes['class'];
}>();

const valueId = useId();
</script>

<template>
    <!-- An outline button's look on the combobox's own trigger. -->
    <ComboboxTrigger
        :aria-describedby="valueId"
        :aria-invalid="invalid"
        :class="
            cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'h-control-sm w-full justify-between border-input font-normal',
                fieldSurface,
                className,
            )
        "
    >
        <span class="sr-only">{{ label }}</span>
        <span :id="valueId" aria-hidden="true" class="truncate">{{ value }}</span>
        <ChevronDownIcon class="pointer-events-none size-4 text-muted-foreground" aria-hidden="true" />
    </ComboboxTrigger>
</template>
