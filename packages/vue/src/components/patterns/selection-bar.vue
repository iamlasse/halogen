<script setup lang="ts">
import { XIcon } from '@lucide/vue';
import Button from '@/components/patterns/button.vue';
import Toolbar, { type ToolbarItem } from '@/components/patterns/toolbar.vue';
import Separator from '@/components/ui/separator.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// A bar over a selection: how many are in it, a way to take more, what runs on them, and a way to clear it. Its actions
// are a toolbar's, which fold into a "More" menu where the row has no room.
const {
    count,
    label,
    selectAll,
    actions = [],
    onClear,
    class: className,
} = defineProps<{
    // Worded, such as "3 selected".
    count: string;
    label: string;
    selectAll?: { label: string; onSelect: () => void };
    actions?: ToolbarItem[];
    onClear: () => void;
    class?: string;
}>();

const t = useTranslator();
</script>

<template>
    <div role="region" :aria-label="label" :class="cn('selection-bar', className)">
        <span data-selection-count="" role="status">{{ count }}</span>
        <Button
            v-if="selectAll"
            variant="link"
            size="sm"
            class="relative hit-area h-control-sm text-primary-text link-underline"
            @click="selectAll.onSelect"
        >
            {{ selectAll.label }}
        </Button>
        <Separator v-if="actions.length > 0" orientation="vertical" class="my-1.5" />
        <Toolbar :items="actions" :label="t('table.actions.open_bulk')" size="sm" class="flex-1" />
        <Button
            variant="ghost"
            icon-only
            size="sm"
            class="relative hit-area size-control-sm"
            :aria-label="t('table.selection.clear')"
            @click="onClear"
        >
            <XIcon aria-hidden="true" />
        </Button>
    </div>
</template>
