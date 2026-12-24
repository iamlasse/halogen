<script setup lang="ts">
import type { NavigationBadge, SubNavigationItem, SubNavigationPosition } from '@halogenhq/core';
import { usePage } from '@inertiajs/vue3';
import { computed, ref, watch, type ComponentPublicInstance } from 'vue';
import Icon from '@/components/icon.vue';
import NavBadge from '@/components/nav-badge.vue';
import PanelLink from '@/components/panel-link.vue';
import RenderHook from '@/components/render-hook.vue';
import Tabs from '@/components/ui/tabs/tabs.vue';
import TabsList from '@/components/ui/tabs/tabs-list.vue';
import TabsTrigger from '@/components/ui/tabs/tabs-trigger.vue';
import { watchScrollEdges } from '@/lib/use-table-scrolling';
import { useSelectedTabInView } from '@/lib/use-selected-tab-in-view';
import { useIsBelow } from '@/lib/use-breakpoint';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { usePanel } from '@/lib/panel-context';

// UI SDK's route tabs: each item is a link, the open page selects its own, and the visit that a link starts updates
// the selection, so the tabs have no change handler. Manual activation keeps the arrow keys from starting a visit on
// each press; Enter follows the focused link. At the start or the end, from `lg` up, the items are a column beside
// the page.
const { items } = defineProps<{
    items?: SubNavigationItem[] | null;
}>();

const t = useTranslator();
const page = usePage<{ subNavigationBadges?: Record<string, NavigationBadge> }>();
const panel = usePanel();
const position: SubNavigationPosition = panel.value.subNavigationPosition ?? 'start';
const badges = computed(() => page.props.subNavigationBadges);
const narrow = useIsBelow('lg');
const edges = ref<HTMLElement | null>(null);
const row = ref<ComponentPublicInstance | null>(null);
watch(
    () => row.value?.$el ?? null,
    (element) => watchScrollEdges(edges.value, element),
    { flush: 'post' },
);
const active = computed(() => items?.find((item) => item.isActive)?.url ?? null);
useSelectedTabInView(() => (row.value?.$el as HTMLElement | undefined) ?? null, active);

const column = computed(() => position !== 'top' && !narrow.value);
const label = t('layout.sub_navigation');

// The fade over each edge of the row where items scroll out of view, as `watchScrollEdges` marks it.
const FADE_START =
    'before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:z-raised before:w-6 before:bg-linear-to-r before:from-background before:opacity-0 before:transition-opacity before:duration-(--duration-fast) rtl:before:bg-linear-to-l data-[scrolled-start]:before:opacity-100';
const FADE_END =
    'after:pointer-events-none after:absolute after:inset-y-0 after:end-0 after:z-raised after:w-6 after:bg-linear-to-l after:from-background after:opacity-0 after:transition-opacity after:duration-(--duration-fast) rtl:after:bg-linear-to-r data-[scrolled-end]:after:opacity-100';
</script>

<template>
    <!-- The page stays outside the tabs' root, whose orientation the registry's tab lists in it would take. -->
    <div
        v-if="items?.length"
        :data-halogen-sub-navigation="position"
        :class="
            cn(
                'flex min-w-0 gap-region',
                column ? 'items-start' : 'flex-col',
                column && position === 'end' && 'flex-row-reverse',
            )
        "
    >
        <nav :aria-label="label" :class="cn('min-w-0', column && 'w-56 shrink-0')">
            <RenderHook hook="subNavigationBefore" />
            <Tabs
                :value="active ?? undefined"
                activation="manual"
                :orientation="column ? 'vertical' : 'horizontal'"
                class="flex-col"
            >
                <div ref="edges" :class="cn('relative', !column && ['tab-row', FADE_START, FADE_END])">
                    <!-- Room inside the scroller for the selected tab's underline and the focus ring, which it would clip. -->
                    <div ref="row" :class="cn(!column && '-m-1 overflow-x-auto p-1')">
                        <TabsList variant="line" :aria-label="label" :class="cn(column ? 'w-full' : 'justify-start')">
                            <TabsTrigger
                                v-for="item in items"
                                :key="item.url"
                                :value="item.url"
                                :aria-current="item.isActive ? 'page' : undefined"
                                class="flex-none group-data-vertical/tabs:min-h-nav-item"
                            >
                                <template #render="{ props: trigger }">
                                    <PanelLink v-bind="{ ...(trigger as object) }" :href="item.url">
                                        <Icon v-if="item.icon" :name="item.icon" aria-hidden="true" />
                                        {{ item.label }}
                                        <NavBadge v-if="badges?.[item.url]" :badge="badges[item.url]" />
                                    </PanelLink>
                                </template>
                            </TabsTrigger>
                        </TabsList>
                    </div>
                </div>
            </Tabs>
            <RenderHook hook="subNavigationAfter" />
        </nav>
        <div class="min-w-0 flex-1">
            <slot />
        </div>
    </div>
    <template v-else>
        <slot />
    </template>
</template>
