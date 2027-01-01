<script setup lang="ts">
import {
    BellIcon,
    FileTextIcon,
    ImageIcon,
    LayoutDashboardIcon,
    PanelLeftIcon,
    SearchIcon,
    SettingsIcon,
    UsersIcon,
} from '@lucide/vue';
import { ref } from 'vue';
import NavUser from '@/components/shell/nav-user.vue';
import SidebarProvider from '@/components/ui/sidebar/sidebar-provider.vue';

// The harness's frame of the demo's chrome: a static sidebar and topbar in the panel's own tokens, so a slice's walk
// screenshots read like the demo admin's, not a bare page. Nothing here runs but the user's menu, which is the ported
// component over the topbar's avatar.
const ITEM = 'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm';
const ACTIVE = 'bg-sidebar-accent text-sidebar-accent-foreground';
const LINK = `${ITEM} text-sidebar-muted`;

const open = ref(true);

const groups: { label: string; items: { label: string; icon: typeof SearchIcon; active?: boolean }[] }[] = [
    {
        label: 'Workspace',
        items: [
            { label: 'Dashboard', icon: LayoutDashboardIcon, active: true },
            { label: 'Posts', icon: FileTextIcon },
            { label: 'Media', icon: ImageIcon },
        ],
    },
    {
        label: 'System',
        items: [
            { label: 'Members', icon: UsersIcon },
            { label: 'Settings', icon: SettingsIcon },
        ],
    },
];
</script>

<template>
    <!-- Marked as the app's layout is, which is what gives the document its top bar's height; and sized by hand, since the
         harness's stylesheet holds only what the package's sources name. -->
    <div data-halogen-layout="" class="flex w-full overflow-hidden" style="height: 100vh">
        <!-- The demo's sidebar goes off-canvas at a phone's width, where only the topbar's toggle brings it back. -->
        <aside v-if="open" class="hidden w-60 flex-none flex-col bg-sidebar text-sidebar-foreground md:flex">
            <div class="flex items-center gap-2 p-4">
                <span class="size-6 shrink-0 rounded-md bg-sidebar-primary" aria-hidden="true" />
                <span class="font-heading text-sm font-semibold">Halogen</span>
            </div>
            <nav class="flex-1 space-y-4 px-3 pb-4">
                <div v-for="group in groups" :key="group.label" class="space-y-0.5">
                    <div class="px-2 pb-1 text-xs font-medium text-sidebar-muted">{{ group.label }}</div>
                    <a
                        v-for="item in group.items"
                        :key="item.label"
                        href="#"
                        :class="[ITEM, item.active ? ACTIVE : LINK]"
                        @click.prevent
                    >
                        <component :is="item.icon" class="size-4" />
                        <span>{{ item.label }}</span>
                    </a>
                </div>
            </nav>
        </aside>
        <!-- The user's menu reads the sidebar's state, which the registry's provider keeps. -->
        <SidebarProvider class="flex min-h-0 min-w-0 flex-1 flex-col">
            <header class="flex flex-none items-center gap-2 border-b px-4" style="height: var(--topbar-height)">
                <button
                    type="button"
                    class="text-muted-foreground hover:text-foreground"
                    aria-label="Toggle sidebar"
                    @click="open = !open"
                >
                    <PanelLeftIcon class="size-4.5" />
                </button>
                <div class="flex-1" />
                <div
                    class="flex h-7 w-56 items-center gap-2 rounded-md border bg-background px-2 text-sm text-muted-foreground"
                >
                    <SearchIcon class="size-3.5" />
                    <span class="flex-1">Search</span>
                    <kbd class="font-mono text-xs">⌘K</kbd>
                </div>
                <button type="button" class="text-muted-foreground hover:text-foreground" aria-label="Notifications">
                    <BellIcon class="size-4" />
                </button>
                <NavUser placement="topbar" />
            </header>
            <main class="relative min-h-0 flex-1 overflow-y-auto p-page">
                <slot />
            </main>
        </SidebarProvider>
    </div>
</template>
