<script setup lang="ts">
import { colorClass, type DatabaseNotification, type Notification } from '@halogenhq/core';
import { formatDate } from '@halogenhq/core/formatted-date';
import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon } from '@lucide/vue';
import { computed, useId, type Component } from 'vue';
import Icon from '@/components/icon.vue';
import NotificationActions from '@/components/notification-actions.vue';
import Button from '@/components/ui/button.vue';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const statusIcons: Record<Notification['status'], Component> = {
    success: CircleCheckIcon,
    warning: TriangleAlertIcon,
    danger: CircleXIcon,
    info: InfoIcon,
};

// A row of the drawer: its icon, its title and body, its since-date, its actions, and the mark and remove
// controls, which each name their notification, as the list repeats their labels. The row reads its state
// through `stored`, which a mark or a partial reload replaces in place.
const { stored, panelPath } = defineProps<{
    stored: DatabaseNotification;
    panelPath?: string;
}>();

const emit = defineEmits<{
    mark: [];
    remove: [];
    action: [action: ActionOf, event: MouseEvent, run?: () => void];
    close: [];
}>();

type ActionOf = Notification['actions'] extends (infer action)[] | undefined ? action : never;

const t = useTranslator();
const title = useId();
const locale = useFormattingLocale();
const timeZone = useTimeZone();

const readAt = computed(() => stored.readAt);
const notification = computed(() => stored.notification);
const date = computed(() =>
    formatDate(stored.createdAt, { format: 'since', locale: locale.value, timeZone: timeZone.value }),
);
const iconClass = computed(() =>
    cn('mt-0.5 size-5 shrink-0', colorClass(notification.value.iconColor ?? notification.value.status, 'text')),
);
</script>

<template>
    <li :class="cn('flex gap-3 border-b px-4 py-3', !readAt && 'bg-muted/50')">
        <Icon v-if="notification.icon" :name="notification.icon" aria-hidden="true" :class="iconClass" />
        <component :is="statusIcons[notification.status]" v-else aria-hidden="true" :class="iconClass" />
        <div class="min-w-0 flex-1">
            <!-- A long word, such as a URL, breaks rather than widening the drawer, which fills a phone's screen. -->
            <p :id="title" class="flex items-center gap-2 text-sm font-medium">
                <span v-if="!readAt" aria-hidden="true" class="size-2 shrink-0 rounded-full bg-primary" />
                <span class="min-w-0 wrap-anywhere">
                    <span v-if="!readAt" class="sr-only">{{ t('notifications.unread_label') }} </span>
                    {{ notification.title }}
                </span>
            </p>
            <!-- Rendered from Markdown and sanitized on the server. -->
            <div
                v-if="notification.bodyHtml"
                class="rich-content mt-0.5 wrap-anywhere text-muted-foreground"
                v-html="notification.bodyHtml"
            />
            <p v-else-if="notification.body" class="mt-0.5 text-sm wrap-anywhere text-muted-foreground">
                {{ notification.body }}
            </p>
            <time
                v-if="date"
                :datetime="date.machine"
                :title="date.full"
                class="mt-1 block text-xs text-muted-foreground"
            >
                {{ date.text }}
            </time>
            <div v-if="notification.actions" class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 empty:hidden">
                <NotificationActions
                    :actions="notification.actions"
                    :panel-path="panelPath"
                    @action="
                        (action: ActionOf, event: MouseEvent, run?: () => void) => emit('action', action, event, run)
                    "
                    @close="emit('close')"
                />
            </div>
            <div class="mt-2 flex gap-4">
                <Button
                    variant="link"
                    size="sm"
                    class="h-auto px-0 text-primary-text link-underline"
                    :aria-describedby="title"
                    @click="emit('mark')"
                >
                    {{ readAt ? t('notifications.mark_as_unread') : t('notifications.mark_as_read') }}
                </Button>
                <Button
                    variant="link"
                    size="sm"
                    class="h-auto px-0 text-destructive"
                    :aria-describedby="title"
                    @click="emit('remove')"
                >
                    {{ t('notifications.remove') }}
                </Button>
            </div>
        </div>
    </li>
</template>
