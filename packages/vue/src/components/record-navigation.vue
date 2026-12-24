<script setup lang="ts">
import { listOf } from '@halogenhq/core/record-navigation';
import type { Resource } from '@halogenhq/core';
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import WhenShown from '@/components/patterns/when-shown.vue';
import RecordNeighbours from '@/components/record-neighbours.vue';
import type { RecordNavigation } from '@/components/record-navigation';
import Skeleton from '@/components/ui/skeleton.vue';

// The records before and after the page's in the list that the user came from, on the same page of theirs, and the
// record's place in it. A page that was opened from elsewhere has none. It ends the header's actions, where the links
// stay under the pointer from one record to the next, whose actions may differ.
const { resource, page } = defineProps<{
    resource: Resource;
    page: 'view' | 'edit';
}>();

const currentPage = usePage();
const list = computed(() => listOf(currentPage.url));
// The resource's opt-out joins the contract sync, as the page prop does.
const shown = computed(
    () => list.value !== undefined && !(resource as { withoutRecordNavigation?: boolean }).withoutRecordNavigation,
);
const neighbours = computed(
    () => (currentPage.props as { recordNavigation?: RecordNavigation | null }).recordNavigation ?? null,
);
</script>

<template>
    <!-- Without neighbours it would still take the gap between the header's actions. -->
    <div class="ms-auto shrink-0 empty:hidden">
        <WhenShown v-if="shown" prop="recordNavigation" eager>
            <template #fallback>
                <Skeleton aria-hidden="true" class="h-control w-22 @lg:w-36" />
            </template>
            <RecordNeighbours v-if="neighbours" :neighbours :resource :page :list="list!" />
        </WhenShown>
    </div>
</template>
