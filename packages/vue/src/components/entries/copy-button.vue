<script setup lang="ts">
import { isBlank } from '@halogenhq/core';
import { CopyIcon } from '@lucide/vue';
import { computed } from 'vue';
import Button from '@/components/ui/button.vue';
import { valueText } from '@/components/columns/text-format';
import { copyText } from '@/lib/clipboard';
import { useTranslator } from '@/lib/i18n';

// A button that copies the entry's value, the items of a list separated by commas, to the clipboard. It shows for a
// value that has something to copy.
const { label, value } = defineProps<{ label: string; value: unknown }>();

const t = useTranslator();

const text = computed(() => {
    const items = (Array.isArray(value) ? value : [value]).filter((item) => !isBlank(item));
    if (!items.length) return undefined;
    return items.map((item) => (typeof item === 'object' ? JSON.stringify(item, null, 2) : valueText(item))).join(', ');
});
</script>

<template>
    <Button
        v-if="text"
        variant="ghost"
        size="icon-xs"
        :aria-label="t('table.copy', { label })"
        @click="copyText(text, t)"
    >
        <CopyIcon />
    </Button>
</template>
