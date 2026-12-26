<script lang="ts">
import type { HttpClient } from '@inertiajs/core';
</script>

<script setup lang="ts">
import { http } from '@inertiajs/vue3';
import { panelPage } from './page';
import { onMounted, ref } from 'vue';
import ActionProgress from '@/components/action-progress.vue';
import CommandPalette from '@/components/command-palette.vue';
import DatabaseNotificationsTrigger from '@/components/database-notifications-trigger.vue';
import NetworkStatus from '@/components/network-status.vue';
import Button from '@/components/ui/button.vue';

// The palette's search answers as the panel's global-search endpoint would.
const search = (query: string) =>
    query.trim() === ''
        ? []
        : [
              {
                  resource: 'products',
                  label: 'Products',
                  results: [
                      {
                          title: 'Aria Wireless Headphones',
                          url: '/admin/products/1',
                          details: [{ label: 'SKU', value: 'AUD-1001' }],
                          actions: [{ name: 'edit', label: 'Edit', url: '/admin/products/1/edit' }],
                      },
                  ],
              },
          ];

// The search asks the harness's client, so the palette can find a record without a server.
const answer: HttpClient['request'] = async ({ url, params }) => {
    if (url.endsWith('/global-search')) {
        return {
            status: 200,
            headers: {} as Record<string, string>,
            data: JSON.stringify(search(String(params?.search ?? ''))),
        };
    }
    // The drawer's partial reload: the page's own props, as the server's partial response would carry them.
    if (url.startsWith('/admin')) {
        return {
            status: 200,
            headers: { 'X-Inertia': 'true', 'Content-Type': 'application/json' },
            data: JSON.stringify({
                component: 'Preview',
                url: panelPage.url,
                version: null,
                props: { databaseNotifications: panelPage.props.databaseNotifications },
            }),
        };
    }
    return { status: 200, headers: {} as Record<string, string>, data: '{}' };
};
onMounted(() => http.setClient({ request: answer }));

const paletteOpen = ref(false);
</script>

<template>
    <!-- P4's surfaces on one page: the bell and its drawer, the ⌘K palette, the network banner's place, and the
         queued runs' progress. The page's props carry the counts and the runs; `search` answers the palette. -->
    <div data-halogen-p4 class="flex flex-col gap-4">
        <NetworkStatus />
        <ActionProgress />
        <div class="flex items-center gap-3">
            <DatabaseNotificationsTrigger placement="topbar" />
            <Button variant="outline" size="sm" @click="paletteOpen = true"> Open the command palette </Button>
        </div>
        <CommandPalette :open="paletteOpen" @open-change="paletteOpen = $event" @show-shortcuts="() => {}" />
    </div>
</template>
