<script setup lang="ts">
import { colorClass, type TableTab } from '@halogenhq/core';
import { cappedCount } from '@halogenhq/core/table';
import { computed, ref } from 'vue';
import Icon from '@/components/icon.vue';
import TabsList from '@/components/ui/tabs/tabs-list.vue';
import TabsTrigger from '@/components/ui/tabs/tabs-trigger.vue';
import { useSelectedTabInView } from '@/lib/use-selected-tab-in-view';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// The list's tabs, as the table names them, each with its count once the server counted it. The tab that the list
// shows is selected from outside, by the Tabs that holds the row.
const { tabs, active, counts, countLimit, label } = defineProps<{
    tabs: TableTab[];
    active: string | undefined;
    // By name, for the tabs that show a badge, once the server counted them.
    counts?: Record<string, number>;
    countLimit?: number | null;
    // What the tabs are of, such as "Posts".
    label: string;
}>();

const t = useTranslator();
// A template ref on a component holds the component, not its element.
const row = ref<HTMLElement | null>(null);
const setRow = (element: unknown) =>
    (row.value = (element as { $el?: HTMLElement } | null)?.$el ?? (element as HTMLElement | null) ?? null);
useSelectedTabInView(row, () => active);

const shown = computed(() =>
    tabs.map((tab) => {
        const count = counts?.[tab.name];
        // A status colour marks records that wait, so an empty tab's count stays gray.
        const color = count ? (tab.badgeColor ?? undefined) : undefined;
        const capped = count === undefined ? null : cappedCount(count, countLimit);
        return {
            tab,
            color,
            badge: !!tab.badgeCount && count !== undefined,
            text: capped === null ? count : t('table.tabs.capped_count', { count: capped }),
        };
    }),
);
</script>

<template>
    <!-- The padding keeps the selected tab's bar, 5 px under the tab, inside the scrolling list; h-9 keeps the tab
         26 px. -->
    <TabsList
        :ref="setRow"
        variant="line"
        data-halogen-tabs=""
        :aria-label="t('table.tabs', { label })"
        class="tab-row max-w-full overflow-x-auto pb-1.5 group-data-horizontal/tabs:h-9"
    >
        <TabsTrigger
            v-for="item in shown"
            :key="item.tab.name"
            :value="item.tab.name"
            :data-halogen-tab="item.tab.name"
            :data-halogen-state="item.tab.name === active ? 'active' : 'inactive'"
        >
            <Icon v-if="item.tab.icon" :name="item.tab.icon" aria-hidden="true" />
            {{ item.tab.label }}
            <span
                v-if="item.badge"
                data-halogen-badge=""
                :data-halogen-color="item.color"
                :class="cn('status-badge', colorClass(item.color ?? 'gray', 'subtle'))"
            >
                {{ item.text }}
            </span>
        </TabsTrigger>
    </TabsList>
</template>
