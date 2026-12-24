<script setup lang="ts">
import { ArrowDownIcon, ArrowUpIcon } from '@lucide/vue';
import { computed } from 'vue';
import { isLocked, labelOf, type ListProps } from '@/components/fields/select';
import Button from '@/components/ui/button.vue';
import { useTranslator } from '@/lib/i18n';

// In the order that the field writes.
const { choice, value, change } = defineProps<ListProps>();

const t = useTranslator();

const shown = computed(() => !isLocked(choice) && value.length >= 2);

const move = (from: number, to: number) => {
    const next = [...value];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
};
</script>

<template>
    <ol v-if="shown" class="flex flex-col gap-1">
        <li
            v-for="(key, index) in value"
            :key="key"
            class="flex items-center gap-1 rounded-md border border-border ps-3 pe-1 text-sm"
        >
            <span class="min-w-0 flex-1 truncate">{{ labelOf(choice.options, key) }}</span>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                :aria-label="t('forms.fields.select.move_up', { label: labelOf(choice.options, key) })"
                :disabled="index === 0"
                @click="move(index, index - 1)"
            >
                <ArrowUpIcon />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                :aria-label="t('forms.fields.select.move_down', { label: labelOf(choice.options, key) })"
                :disabled="index === value.length - 1"
                @click="move(index, index + 1)"
            >
                <ArrowDownIcon />
            </Button>
        </li>
    </ol>
</template>
