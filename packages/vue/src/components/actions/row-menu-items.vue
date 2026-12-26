<script setup lang="ts">
import type { ActionGroup } from '@halogenhq/core';
import { computed, type Ref } from 'vue';
import MenuItems from '@/components/actions/menu-items.vue';
import { recordActionRun, type RecordRunProps } from '@/components/actions/record-actions';
import { useTranslator } from '@/lib/i18n';

// What a menu that a table's rows share shows on the row that opened it.
const { group, trigger, ...run } = defineProps<
    RecordRunProps & {
        group: ActionGroup;
        // The trigger that opened the menu on that row, where a modal it opens returns the focus.
        trigger: Ref<HTMLElement | null>;
    }
>();

const t = useTranslator();
const shown = computed(() => recordActionRun(run as RecordRunProps, t));
</script>

<template>
    <MenuItems
        :items="group.group"
        :states="shown.states"
        :running="shown.running"
        @run="(action) => shown.run(action, trigger.value)"
    />
</template>
