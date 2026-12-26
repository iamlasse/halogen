<script setup lang="ts">
import type { RowTarget } from '@halogenhq/core/table';
import { config } from '@inertiajs/core';
import { Link } from '@inertiajs/vue3';
import { isPanelUrl } from '@halogenhq/core';
import { useRows } from '@/components/table/data-table-cells';

// Out of the tab order where the row takes the focus. A panel link prefetches on mousedown, which a pointer sweeping
// across the rows never starts; any other may lead to a page that isn't Inertia's, so it is a plain link.
const { target, focusable, newTab } = defineProps<{
    target: RowTarget;
    focusable: boolean;
    newTab: boolean;
}>();

const { panelPath } = useRows();
// Out of the tab order where the row takes the focus.
const tabIndex = focusable ? undefined : -1;
</script>

<template>
    <a
        v-if="newTab || !isPanelUrl(target.url, panelPath)"
        :href="target.url"
        v-bind="{ tabindex: tabIndex }"
        data-row-link=""
        :target="newTab ? '_blank' : undefined"
        :rel="newTab ? 'noopener noreferrer' : undefined"
    >
        <slot />
    </a>
    <Link
        v-else-if="target.only"
        :href="target.url"
        :only="target.only"
        preserve-state
        preserve-scroll
        v-bind="{ tabindex: tabIndex }"
        data-row-link=""
    >
        <slot />
    </Link>
    <!-- A click prefetch expires immediately by default. A second press would fetch the same edit page again and could
         replace the form just as its user saves it. Keep it until the usual expiry or a tagged write. -->
    <Link
        v-else
        :href="target.url"
        prefetch="click"
        :cache-for="config.get('prefetch.cacheFor')"
        :cache-tags="target.cacheTags"
        v-bind="{ tabindex: tabIndex }"
        data-row-link=""
    >
        <slot />
    </Link>
</template>
