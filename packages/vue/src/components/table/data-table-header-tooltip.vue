<script setup lang="ts">
import { CircleHelpIcon } from '@lucide/vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';

// A column's heading, where it needs to say more. A press opens and closes the tooltip too, as on a touch screen,
// which has no hover (UI SDK's toggleable tooltip).
const { text } = defineProps<{ text: string }>();
</script>

<template>
    <!-- `toggleable` reaches UI SDK's tooltip through the registry's wrapper. -->
    <Tooltip toggleable type="label">
        <TooltipTrigger
            class="ms-1 inline-flex rounded-sm align-middle text-muted-foreground hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
            <CircleHelpIcon class="size-3.5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>{{ text }}</TooltipContent>
    </Tooltip>
</template>
