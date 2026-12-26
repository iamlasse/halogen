<script setup lang="ts">
import {
    subscribeToDatabaseNotificationsOpen,
    type DatabaseNotifications as Settings,
    type DatabaseNotificationsPosition,
} from '@halogenhq/core';
import { usePage } from '@inertiajs/vue3';
import { BellIcon } from '@lucide/vue';
import { announce } from '@ui-sdk/core';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import Suspense from '@/components/suspense.vue';
import SheetContent from '@/components/patterns/sheet.vue';
import { Sheet, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import Button from '@/components/ui/button.vue';
import { lazyExport } from '@/lib/lazy';
import { usePolling } from '@/lib/use-polling';
import { usePanel } from '@/lib/panel-context';
import { useTranslator } from '@/lib/i18n';

// The drawer's code, which the bell starts as the pointer presses it or the focus reaches it, and the drawer waits for.
const load = () => import('@/components/database-notifications.vue');
const Drawer = lazyExport(
    () => load().then((module) => ({ DatabaseNotifications: module.default })),
    'DatabaseNotifications',
);
const starts = { onPointerdown: () => void load(), onFocus: () => void load() };

// The header and the sidebar's footer both render it, and the one that the panel doesn't place it in renders nothing.
// A count of `null` says that the store failed, which the server reported, and hides the bell until a later page
// counts again.
const { placement } = defineProps<{ placement: DatabaseNotificationsPosition }>();

const t = useTranslator();
const panel = usePanel();
const settings = computed(() => panel.value?.databaseNotifications as Settings | undefined);
const page = usePage();
const count = computed(() => page.props.unreadDatabaseNotificationsCount as number | null | undefined);
const shown = computed(
    () => !!settings.value && count.value !== null && (settings.value.position ?? 'topbar') === placement,
);

// `openDatabaseNotifications()` from a host's component opens the drawer too.
const open = ref(false);
let unsubscribe: (() => void) | undefined;
onMounted(() => {
    unsubscribe = subscribeToDatabaseNotificationsOpen(() => (open.value = true));
});
onUnmounted(() => unsubscribe?.());

// Every page carries the count, and the bell reloads it alone. UI SDK's live region reads out a rise that a poll finds.
usePolling(
    settings.value?.pollingInterval ?? 0,
    () => ({
        only: ['unreadDatabaseNotificationsCount'],
        onSuccess: (page) => {
            const after = (page.props.unreadDatabaseNotificationsCount as number | undefined) ?? 0;
            if (after > (count.value ?? 0)) announce(t('notifications.unread', { count: after }));
        },
    }),
    () => shown.value && !!settings.value?.pollingInterval,
);

const label = computed(() =>
    (count.value ?? 0) > 0 ? t('notifications.open', { count: count.value ?? 0 }) : t('notifications.heading'),
);
const shownCount = computed(() => ((count.value ?? 0) > 99 ? '99+' : String(count.value ?? 0)));
</script>

<template>
    <Sheet v-if="shown" :open="open" @update:open="open = $event">
        <template v-if="placement === 'sidebar'">
            <SidebarMenu>
                <SidebarMenuItem>
                    <SheetTrigger>
                        <template #render="{ props }">
                            <SidebarMenuButton :aria-label="label" v-bind="{ ...starts, ...props }" as-child>
                                <span class="flex items-center gap-2">
                                    <AliasedIcon alias="topbarOpenDatabaseNotificationsButton" :fallback="BellIcon" />
                                    {{ t('notifications.heading') }}
                                </span>
                            </SidebarMenuButton>
                        </template>
                    </SheetTrigger>
                    <SidebarMenuBadge v-if="(count ?? 0) > 0" class="tabular-nums">{{ shownCount }}</SidebarMenuBadge>
                </SidebarMenuItem>
            </SidebarMenu>
        </template>
        <template v-else>
            <SheetTrigger>
                <template #render="{ props }">
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        class="relative"
                        :aria-label="label"
                        v-bind="{ ...starts, ...props }"
                    />
                </template>
                <AliasedIcon alias="topbarOpenDatabaseNotificationsButton" :fallback="BellIcon" />
                <span
                    v-if="(count ?? 0) > 0"
                    aria-hidden="true"
                    class="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-count text-primary-foreground tabular-nums"
                >
                    {{ shownCount }}
                </span>
            </SheetTrigger>
        </template>
        <!-- The whole width of a phone, where the drawer is the page, and the registry's small sheet from `sm`. -->
        <SheetContent class="gap-0 data-[side=right]:w-full">
            <Suspense>
                <Drawer :open="open" @close="open = false" />
                <template #fallback>
                    <SheetHeader class="border-b pe-12">
                        <SheetTitle>{{ t('notifications.heading') }}</SheetTitle>
                    </SheetHeader>
                </template>
            </Suspense>
        </SheetContent>
    </Sheet>
</template>
