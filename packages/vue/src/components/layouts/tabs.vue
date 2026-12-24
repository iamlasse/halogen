<script setup lang="ts">
import { colorClass, type Tab, type Tabs as TabsComponent } from '@halogenhq/core';
import type { ComponentPublicInstance, VNode } from 'vue';
import { ref } from 'vue';
import Icon from '@/components/icon.vue';
import Tabs from '@/components/ui/tabs/tabs.vue';
import TabsContent from '@/components/ui/tabs/tabs-content.vue';
import TabsList from '@/components/ui/tabs/tabs-list.vue';
import TabsTrigger from '@/components/ui/tabs/tabs-trigger.vue';
import { useIsBelow } from '@/lib/use-breakpoint';
import { useQueryKey } from '@/lib/use-query-key';
import { useSelectedTabInView } from '@/lib/use-selected-tab-in-view';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const { component, tabs, renderTab } = defineProps<{
    component: TabsComponent;
    // `count` is how many items the relationship field of a `badgeCount` holds.
    tabs: { tab: Tab; errors: number; count?: number }[];
    renderTab: (tab: Tab) => VNode | VNode[];
}>();

const t = useTranslator();
const keys = tabs.map(({ tab }) => tab.key);
const { open, setOpen } = useQueryKey('tab', keys, {
    fallback: component.activeTab,
    remember: component.persistTab ? `tabs:${keys.join(',')}` : null,
});
const narrow = useIsBelow('md');
const vertical = !!component.vertical && !narrow;
const contained = component.contained ?? true;

// The badge a tab carries: its own, or the relationship field's count.
const badgeOf = ({ tab, count }: { tab: Tab; count?: number }) =>
    tab.badge ?? (count !== undefined ? String(count) : undefined);

// The row that the tabs scroll, so the tab selected as the list mounts finds its way into view.
const row = ref<ComponentPublicInstance | null>(null);
useSelectedTabInView(() => (row.value?.$el as HTMLElement | undefined) ?? null, open);

// The panels by their tab's key, which an invalid control's report looks its tab up in.
const panels = new Map<string, HTMLElement>();

// The browser reports every invalid control in turn, then focuses the first, so only the first one's tab opens. It
// runs microtasks between the reports, which are one task, so the next task ends the round.
let reported = false;
const reveal = (event: Event) => {
    if (reported) return;
    reported = true;
    setTimeout(() => (reported = false));
    const key = [...panels].find(([, panel]) => panel.contains(event.target as Node))?.[0];
    if (key !== undefined) setOpen(key);
};

const holdPanel = (tab: Tab, instance: ComponentPublicInstance | null) => {
    const element = instance?.$el as HTMLElement | undefined;
    if (element) panels.set(tab.key, element);
    else panels.delete(tab.key);
};
</script>

<template>
    <Tabs
        :value="open"
        :orientation="vertical ? 'vertical' : 'horizontal'"
        :data-contained="contained || undefined"
        :class="cn(contained && 'section-card gap-4 p-section data-vertical:flex-row')"
        @update:value="setOpen"
        @invalid.capture="reveal"
    >
        <!-- The builder takes no label for its tabs, so they are named as Filament names an unlabeled set. The selected
             tab's bar hangs under it, which the scrolling list keeps room for rather than clip. -->
        <TabsList
            :ref="(instance) => (row = instance as ComponentPublicInstance | null)"
            variant="line"
            :aria-label="t('forms.layouts.tabs')"
            :class="
                vertical
                    ? 'shrink-0'
                    : 'tab-row max-w-full justify-start overflow-x-auto pb-1.5 group-data-horizontal/tabs:h-auto'
            "
        >
            <TabsTrigger
                v-for="entry in tabs"
                :key="entry.tab.key"
                :value="entry.tab.key"
                :aria-label="
                    entry.errors > 0
                        ? t('forms.layouts.tab_errors', { label: entry.tab.label, count: entry.errors })
                        : undefined
                "
            >
                <Icon v-if="entry.tab.icon" :name="entry.tab.icon" />
                <!-- The flex layout drops the space, so the badge carries one of its own, apart from the label. -->
                {{ entry.tab.label + ' '
                }}<span
                    v-if="badgeOf(entry) !== undefined && entry.errors === 0"
                    data-halogen-badge=""
                    :data-halogen-color="entry.tab.badgeColor ?? undefined"
                    :class="cn('status-badge', colorClass(entry.tab.badgeColor ?? 'gray', 'subtle'))"
                    >{{ badgeOf(entry) }}</span
                >
                <span
                    v-if="entry.errors > 0"
                    aria-hidden="true"
                    data-halogen-badge=""
                    data-halogen-color="danger"
                    :class="cn('status-badge', colorClass('danger', 'subtle'))"
                    >{{ entry.errors }}</span
                >
            </TabsTrigger>
        </TabsList>
        <TabsContent
            v-for="{ tab } in tabs"
            :key="tab.key"
            :value="tab.key"
            keep-mounted
            class="min-w-0"
            :ref="(instance) => holdPanel(tab, instance as ComponentPublicInstance | null)"
        >
            <component :is="renderTab(tab)" />
        </TabsContent>
    </Tabs>
</template>
