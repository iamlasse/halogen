<script setup lang="ts">
import { colorClass } from '@halogenhq/core';
import { ArrowDownUpIcon, CheckIcon } from '@lucide/vue';
import { computed } from 'vue';
import DisabledTrigger from '@/components/actions/disabled-trigger.vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The rows move only while the list shows them all in the table's order, since the server writes every record's
// position. The rows' code starts loading as the pointer or the focus reaches the button.
const { reordering, inTableOrder } = defineProps<{
    reordering: boolean;
    // Whether the list shows every record in the table's order.
    inTableOrder: boolean;
}>();

const emit = defineEmits<{ toggle: [reordering: boolean] }>();

const t = useTranslator();
const label = computed(() => t(reordering ? 'table.reorder.disable' : 'table.reorder.enable'));
const load = () => void import('@/components/table/data-table-reorder.vue');
</script>

<template>
    <DisabledTrigger
        v-if="!reordering && !inTableOrder"
        :button="{ size: 'md' }"
        :reason="t('table.reorder.unavailable')"
    >
        <ArrowDownUpIcon aria-hidden="true" />
        {{ label }}
    </DisabledTrigger>
    <Button
        v-else
        :variant="reordering ? 'default' : 'outline'"
        :class="cn('h-control', reordering ? colorClass('primary', 'solid') : controlSurface)"
        @pointerenter="load"
        @focus="load"
        @click="emit('toggle', !reordering)"
    >
        <CheckIcon v-if="reordering" aria-hidden="true" />
        <ArrowDownUpIcon v-else aria-hidden="true" />
        {{ label }}
    </Button>
</template>
