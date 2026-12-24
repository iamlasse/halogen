<script setup lang="ts">
import { initials, type ActivityEntry } from '@halogenhq/core';
import { formatDate } from '@halogenhq/core/formatted-date';
import { computed } from 'vue';
import { activityLabel, actorName } from '@/components/activity-timeline';
import ActivityChanges from '@/components/activity-changes.vue';
import Avatar from '@/components/ui/avatar/avatar.vue';
import AvatarFallback from '@/components/ui/avatar/avatar-fallback.vue';
import AvatarImage from '@/components/ui/avatar/avatar-image.vue';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// One entry of the log: who acted, on what, when, and the fields the action changed.
const { entry } = defineProps<{ entry: ActivityEntry }>();

const t = useTranslator();
const locale = useFormattingLocale();
const timeZone = useTimeZone();

const date = computed(() =>
    formatDate(entry.createdAt, { format: 'since', locale: locale.value, timeZone: timeZone.value }),
);
</script>

<template>
    <li class="flex gap-3 border-b py-3 last:border-b-0">
        <Avatar class="size-8 shrink-0 rounded-lg">
            <AvatarImage v-if="entry.actor?.avatarUrl" :src="entry.actor.avatarUrl" alt="" class="rounded-lg" />
            <AvatarFallback class="rounded-lg text-foreground">{{
                entry.actor ? initials(entry.actor.name) : ''
            }}</AvatarFallback>
        </Avatar>
        <div class="min-w-0 flex-1">
            <p class="text-sm">
                <span class="font-medium">{{ actorName(entry, t) }}</span>
                {{ ' ' }}
                <span class="text-muted-foreground">{{ activityLabel(entry, t) }}</span>
            </p>
            <time v-if="date" :datetime="date.machine" :title="date.full" class="block text-xs text-muted-foreground">
                {{ date.text }}
            </time>
            <ActivityChanges :changes="entry.changes" class="mt-2" />
        </div>
    </li>
</template>
