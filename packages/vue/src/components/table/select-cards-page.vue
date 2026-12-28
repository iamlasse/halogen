<script setup lang="ts">
import { useId } from 'vue';
import Label from '@/components/ui/label.vue';
import SelectPageCheckbox from '@/components/table/select-page-checkbox.vue';
import { useTranslator } from '@/lib/i18n';

// Above the cards, as a table's header checkbox is above its rows, and boxed as a card is, so that its checkbox lines
// up with theirs.
const id = useId();
const t = useTranslator();
</script>

<template>
    <div class="flex items-center gap-2 border border-transparent px-3">
        <SelectPageCheckbox :id="id" />
        <Label :for="id" class="font-normal text-muted-foreground">{{ t('table.selection.select_page') }}</Label>
    </div>
</template>
