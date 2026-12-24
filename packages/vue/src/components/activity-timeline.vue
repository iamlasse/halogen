<script setup lang="ts">
import { initials, type ActivityEntry, type ActivityPage } from '@halogenhq/core';
import { formatDate } from '@halogenhq/core/formatted-date';
import { InfiniteScroll, Link, usePage } from '@inertiajs/vue3';
import { ArrowRightIcon } from '@lucide/vue';
import { computed } from 'vue';
import ActivityItem from '@/components/activity-item.vue';
import Loading from '@/components/loading.vue';
import Section from '@/components/patterns/section.vue';
import WhenShown from '@/components/patterns/when-shown.vue';
import Avatar from '@/components/ui/avatar/avatar.vue';
import AvatarFallback from '@/components/ui/avatar/avatar-fallback.vue';
import AvatarImage from '@/components/ui/avatar/avatar-image.vue';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';
import { useIsWriting } from '@/lib/writes';

// Loads as the section scrolls into view, and then a page at a time.
const { url } = defineProps<{
    // The activity log, which the section's heading links to.
    url?: string | null;
}>();

const t = useTranslator();
const page = usePage<{ activity?: ActivityPage | null }>();

const entries = computed(() => page.props.activity?.data ?? []);
const writing = useIsWriting();
</script>

<template>
    <Section :title="t('activity.heading')">
        <template v-if="url" #actions>
            <Link
                :href="url"
                class="relative hit-area inline-flex items-center gap-1 text-sm text-primary-text link-underline"
            >
                {{ t('activity.view_all') }}
                <ArrowRightIcon aria-hidden="true" class="size-4 rtl:rotate-180" />
            </Link>
        </template>
        <WhenShown prop="activity" eager>
            <template #fallback><Loading /></template>
            <p v-if="entries.length === 0" class="text-sm text-muted-foreground">{{ t('activity.empty') }}</p>
            <!-- Pages through `activity` alone, leaving the page's address as it is. -->
            <InfiniteScroll
                v-else
                data="activity"
                as="ol"
                preserve-url
                only-next
                :manual="writing"
                class="flex flex-col"
            >
                <template #loading><Loading /></template>
                <template #default>
                    <ActivityItem v-for="entry in entries" :key="entry.id" :entry />
                </template>
            </InfiniteScroll>
        </WhenShown>
    </Section>
</template>
