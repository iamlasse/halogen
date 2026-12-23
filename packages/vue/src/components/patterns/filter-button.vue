<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import AliasedIcon from '@/components/aliased-icon.vue';
import { FilterIcon } from '@lucide/vue';
import Button from '@/components/patterns/button.vue';

const { count, class: className } = defineProps<{
    // The count of the active filters.
    count: number;
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();
</script>

<template>
    <Button variant="outline" :class="cn(className)">
        <AliasedIcon alias="tablesFiltersTriggerButton" :fallback="FilterIcon" aria-hidden="true" />
        <!-- A phone's toolbar keeps the funnel and the count, whose room its search takes. -->
        <span class="@max-sm/list:sr-only">{{ t('table.filters.label') }}</span>
        <!-- Named "Filters 2", its label and its count as they show (WCAG 2.5.3); the flex layout drops the space. -->
        <template v-if="count > 0">
            <span class="font-medium text-muted-foreground tabular-nums">{{ count }}</span>
        </template>
    </Button>
</template>
