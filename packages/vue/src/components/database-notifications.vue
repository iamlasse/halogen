<script setup lang="ts">
import { InfiniteScroll } from '@inertiajs/vue3';
import { BellOffIcon } from '@lucide/vue';
import type { DatabaseNotification } from '@halogenhq/core';
import { computed } from 'vue';
import DatabaseNotificationItem from '@/components/database-notification-item.vue';
import Button from '@/components/ui/button.vue';
import { SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import Skeleton from '@/components/ui/skeleton.vue';
import { useDatabaseNotifications } from '@/lib/use-database-notifications';
import { useIsWriting } from '@/lib/writes';
import { usePanel } from '@/lib/panel-context';
import { useTranslator } from '@/lib/i18n';

// Filament's `DatabaseNotifications.php`: newest first, a page at a time as the list scrolls.
const { open, onClose } = defineProps<{
    open: boolean;
    onClose: () => void;
}>();

const t = useTranslator();
const {
    notifications,
    count,
    mark,
    remove,
    markAllAsRead,
    clear,
    open: openAction,
} = useDatabaseNotifications(() => open);
const panelPath = computed(() => usePanel().value.path);
const writing = useIsWriting();

const onAction = (stored: DatabaseNotification, action: any, event: MouseEvent, run?: () => void) =>
    openAction(stored, action, event, run);
</script>

<template>
    <SheetHeader class="gap-2 border-b pe-12">
        <SheetTitle>{{ t('notifications.heading') }}</SheetTitle>
        <div v-if="notifications !== undefined && notifications.length > 0" class="flex gap-4">
            <Button
                v-if="count > 0"
                variant="link"
                size="sm"
                class="h-auto px-0 text-primary-text link-underline"
                @click="markAllAsRead"
            >
                {{ t('notifications.mark_all_as_read') }}
            </Button>
            <Button variant="link" size="sm" class="h-auto px-0 text-destructive" @click="clear">
                {{ t('notifications.clear') }}
            </Button>
        </div>
    </SheetHeader>
    <div class="min-h-0 flex-1 overflow-y-auto">
        <div v-if="notifications === undefined" aria-busy="true" class="flex flex-col gap-4 px-4 py-3">
            <span class="sr-only">{{ t('notifications.loading') }}</span>
            <div v-for="row in 3" :key="row" class="flex gap-3">
                <Skeleton class="size-5 rounded-full" />
                <div class="flex flex-1 flex-col gap-2">
                    <Skeleton class="h-4 w-2/3" />
                    <Skeleton class="h-3 w-1/3" />
                </div>
            </div>
        </div>
        <div v-else-if="notifications.length === 0" class="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <BellOffIcon aria-hidden="true" class="size-8 text-muted-foreground" />
            <p class="text-sm font-medium">{{ t('notifications.empty.heading') }}</p>
            <SheetDescription>{{ t('notifications.empty.description') }}</SheetDescription>
        </div>
        <!-- Pages through `databaseNotifications` alone, leaving the page's address as it is. A closing drawer
             drops it, as the visit that follows may leave the page that the list was loaded on. -->
        <InfiniteScroll v-else-if="open" data="databaseNotifications" as="ul" preserve-url only-next :manual="writing">
            <template #loading>
                <div aria-busy="true" class="flex flex-col gap-4 px-4 py-3">
                    <span class="sr-only">{{ t('notifications.loading') }}</span>
                    <div class="flex gap-3">
                        <Skeleton class="size-5 rounded-full" />
                        <div class="flex flex-1 flex-col gap-2">
                            <Skeleton class="h-4 w-2/3" />
                            <Skeleton class="h-3 w-1/3" />
                        </div>
                    </div>
                </div>
            </template>
            <template #default>
                <DatabaseNotificationItem
                    v-for="stored in notifications"
                    :key="stored.id"
                    :stored
                    :panel-path="panelPath"
                    @mark="mark(stored, !stored.readAt)"
                    @remove="remove(stored)"
                    @action="(action, event, run) => onAction(stored, action, event, run)"
                    @close="onClose"
                />
            </template>
        </InfiniteScroll>
        <ul v-else>
            <DatabaseNotificationItem
                v-for="stored in notifications"
                :key="stored.id"
                :stored
                :panel-path="panelPath"
                @mark="mark(stored, !stored.readAt)"
                @remove="remove(stored)"
                @action="(action, event, run) => onAction(stored, action, event, run)"
                @close="onClose"
            />
        </ul>
    </div>
</template>
