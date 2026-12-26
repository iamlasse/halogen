<script setup lang="ts">
import { colorsOf, type ColorColumn } from '@halogenhq/core';
import { CopyIcon } from '@lucide/vue';
import { computed } from 'vue';
import type { ColumnCellProps } from '@/components/columns/column-cell';
import ColorSwatches from '@/components/columns/color-swatches.vue';
import Placeholder from '@/components/columns/placeholder.vue';
import Button from '@/components/ui/button.vue';
import { copyText } from '@/lib/clipboard';
import { useTranslator } from '@/lib/i18n';

const { column, value } = defineProps<ColumnCellProps<ColorColumn>>();

const t = useTranslator();
const colors = computed(() => colorsOf(value));

const copy = () => void copyText(colors.value.join(', '), t);
</script>

<template>
    <Placeholder v-if="!colors.length" />
    <span v-else class="inline-flex items-center gap-1.5">
        <ColorSwatches :colors :wrap="column.wrap" />
        <Button
            v-if="column.copyable"
            variant="ghost"
            size="icon-xs"
            :aria-label="t('table.copy', { label: column.label })"
            @click="copy"
        >
            <CopyIcon />
        </Button>
    </span>
</template>
