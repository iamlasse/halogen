<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import AliasedIcon from '@/components/aliased-icon.vue';
import Button from '@/components/ui/button.vue';
import { FilterIcon } from '@lucide/vue';
import { controlSurface } from '@/components/fields/control-state';

// The button that opens a list's or a dashboard's filters, with the count of the active ones.
const { count, class: className } = defineProps<{
    // The count of the active filters.
    count: number;
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();
</script>

<template>
    <!-- The registry's outline button on the control's surface, as react's. -->
    <Button variant="outline" :class="cn('h-control', controlSurface, className)">
        <AliasedIcon alias="tablesFiltersTriggerButton" :fallback="FilterIcon" aria-hidden="true" />
        {{ t('table.filters.label') }}
        <!-- Named "Filters 2", its label and its count as they show (WCAG 2.5.3); the flex layout drops the space. -->
        <template v-if="count > 0">
            {{ ' ' }}
            <span class="font-medium text-muted-foreground tabular-nums">{{ count }}</span>
        </template>
    </Button>
</template>
