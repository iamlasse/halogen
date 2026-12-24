<script setup lang="ts">
import { isPresented, type ActivityChange } from '@halogenhq/core';
import { computed } from 'vue';
import FieldValue from '@/components/entries/field-value.vue';
import { useTranslator } from '@/lib/i18n';

// One side of a change: the value as the record's View page formats the field, or the words for the sides that hold
// nothing or a secret.
const {
    change,
    value,
    old = false,
} = defineProps<{
    change: ActivityChange;
    value: unknown;
    old?: boolean;
}>();

const t = useTranslator();

const field = change.component as ((typeof change)['component'] & Record<string, unknown>) | undefined;
const presented = field && isPresented(field as never) ? field : undefined;
const blank = value === null || value === undefined || value === '';
const text = computed(() => (typeof value === 'string' ? value : JSON.stringify(value)));
</script>

<template>
    <del v-if="old" class="min-w-0 text-muted-foreground decoration-muted-foreground/60">
        <span v-if="blank" class="text-muted-foreground italic">{{ t('activity.empty_value') }}</span>
        <FieldValue v-else-if="presented" :component="{ ...presented, hiddenLabel: true } as never" :value />
        <span v-else class="wrap-anywhere">{{ text }}</span>
    </del>
    <ins v-else class="min-w-0 no-underline">
        <span v-if="blank" class="text-muted-foreground italic">{{ t('activity.empty_value') }}</span>
        <FieldValue v-else-if="presented" :component="{ ...presented, hiddenLabel: true } as never" :value />
        <span v-else class="wrap-anywhere">{{ text }}</span>
    </ins>
</template>
