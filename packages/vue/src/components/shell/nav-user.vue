<script setup lang="ts">
import { colorClass, forgetUserStorage, initials, isPanelUrl, localeName, type MenuItem } from '@halogenhq/core';
import { router, Link } from '@inertiajs/vue3';
import { ChevronsUpDownIcon, LogInIcon, LogOutIcon, MonitorIcon, MoonIcon, SunIcon } from '@lucide/vue';
import { computed, ref } from 'vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import Icon from '@/components/icon.vue';
import RenderHook from '@/components/render-hook.vue';
import Avatar from '@/components/ui/avatar/avatar.vue';
import AvatarFallback from '@/components/ui/avatar/avatar-fallback.vue';
import AvatarImage from '@/components/ui/avatar/avatar-image.vue';
import Button from '@/components/ui/button.vue';
import DropdownMenu from '@/components/ui/dropdown-menu/dropdown-menu.vue';
import DropdownMenuContent from '@/components/ui/dropdown-menu/dropdown-menu-content.vue';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuItem from '@/components/ui/dropdown-menu/dropdown-menu-item.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import DropdownMenuRadioGroup from '@/components/ui/dropdown-menu/dropdown-menu-radio-group.vue';
import DropdownMenuRadioItem from '@/components/ui/dropdown-menu/dropdown-menu-radio-item.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/dropdown-menu-trigger.vue';
import SidebarMenu from '@/components/ui/sidebar/sidebar-menu.vue';
import SidebarMenuButton from '@/components/ui/sidebar/sidebar-menu-button.vue';
import SidebarMenuItem from '@/components/ui/sidebar/sidebar-menu-item.vue';
import { useActionRunner } from '@/components/actions/action-runner';
import { useAppearance, type Appearance } from '@/lib/use-appearance';
import { useShellSidebar } from '@/lib/use-shell-sidebar';
import { body } from '@/lib/body';
import { useTranslator } from '@/lib/i18n';
import { useAuth, usePanel, usePlace } from '@/lib/panel-context';
import { renderHooksAt, type RenderHook as HookName } from '@halogenhq/core';

// The user's menu, at the end of the bar above the page or in the sidebar: who they are, what the panel lets them
// reach from there, the appearance, the language where the panel has more than one, and the way out. A guest of a
// panel with guest access has a "Log in" link in its place.
const { placement } = defineProps<{ placement: 'sidebar' | 'topbar' }>();

const panel = usePanel();
const auth = useAuth();
const place = usePlace();
const { overPage } = useShellSidebar();
const { appearance, updateAppearance } = useAppearance();
const t = useTranslator();
// The trigger that opened the menu, where the focus returns once a modal it opened has closed.
const trigger = ref<HTMLElement | null>(null);
const setTrigger = (element: unknown) =>
    (trigger.value = (element as { $el?: HTMLElement } | null)?.$el ?? (element as HTMLElement | null) ?? null);
const runner = useActionRunner(() => ({ slug: 'user-menu', resourceUrl: `${panel.value.path}/user-menu` }));

const user = computed(() => auth.value.user);
const menu = computed(() => panel.value.userMenu);
// Where a guest's "Log in" link shows: the topbar, or the sidebar where the panel has no topbar.
const loginPlacement = computed(() => (panel.value.withoutTopbar ? 'sidebar' : 'topbar'));
const groups = computed(() => menu.value?.groups ?? []);

// What each item of the menu draws as, and where it leads.
const looksOf = (item: MenuItem) => ({
    variant: item.color === 'danger' ? ('destructive' as const) : ('default' as const),
    class: item.color && item.color !== 'danger' ? colorClass(item.color, 'text') : undefined,
});
const linkOf = (item: MenuItem) => {
    const url = item.url ?? '';
    return {
        is: isPanelUrl(url, panel.value.path) ? Link : 'a',
        href: url,
        ...(item.openUrlInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
    };
};
const run = (item: MenuItem) => {
    const action = item.action;
    if (!action) return;
    const url = `${panel.value.path}/user-menu/actions/${encodeURIComponent(action.name)}`;
    // The modal outlives the menu, so the focus returns to the menu's trigger.
    runner.run(action, url, trigger.value, { onSuccess: () => router.flushAll() });
};

const hasHook = (hook: HookName) =>
    renderHooksAt(panel.value.renderHooks, place.value).some((item) => item.hook === hook);

const setLocale = (locale: string | null) => {
    if (!locale) return;
    // The prefetch cache holds pages in the language the user leaves.
    router.put(`${panel.value.path}/locale`, { locale }, { preserveScroll: true, onSuccess: () => router.flushAll() });
};
// The prefetch cache holds the previous user's pages, and the browser their lists' searches, layouts and recent
// records, none of which the next user may see.
const logout = () =>
    router.post(
        `${panel.value.path}/logout`,
        {},
        {
            onSuccess: () => {
                router.flushAll();
                forgetUserStorage();
            },
        },
    );
</script>

<template>
    <Button v-if="!user && panel.loginUrl && placement === loginPlacement" variant="ghost" size="sm">
        <template #render="{ props, children }">
            <Link v-bind="props" :href="panel.loginUrl"><component :is="children" /></Link>
        </template>
        <LogInIcon aria-hidden="true" />
        {{ t('layout.user_menu.login') }}
    </Button>
    <DropdownMenu v-else-if="user && menu && (menu.position ?? 'topbar') === placement">
        <template v-if="placement === 'sidebar'">
            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenuTrigger>
                        <template #render="{ props }">
                            <SidebarMenuButton v-bind="props" size="lg" class="data-open:bg-sidebar-accent">
                                <Avatar aria-hidden="true">
                                    <AvatarImage v-if="user.avatarUrl" :src="user.avatarUrl" alt="" />
                                    <!-- Decorative, as the image is: the user's name follows it. The sidebar sits on the
                                         muted tone, so its avatar takes the sidebar's next step. -->
                                    <AvatarFallback aria-hidden="true" class="bg-sidebar-accent">
                                        {{ initials(user.name) }}
                                    </AvatarFallback>
                                </Avatar>
                                <div class="grid flex-1 text-start text-sm leading-tight">
                                    <span class="truncate font-medium">{{ user.name }}</span>
                                    <span v-if="user.email" class="truncate text-xs text-sidebar-muted">
                                        {{ user.email }}
                                    </span>
                                </div>
                                <ChevronsUpDownIcon class="ms-auto size-4" />
                            </SidebarMenuButton>
                        </template>
                    </DropdownMenuTrigger>
                </SidebarMenuItem>
            </SidebarMenu>
        </template>
        <DropdownMenuTrigger v-else>
            <template #render="{ props }">
                <Button :ref="setTrigger" v-bind="props" variant="ghost" size="icon" class="rounded-full">
                    <Avatar aria-hidden="true">
                        <AvatarImage v-if="user.avatarUrl" :src="user.avatarUrl" alt="" />
                        <AvatarFallback aria-hidden="true">{{ initials(user.name) }}</AvatarFallback>
                    </Avatar>
                    <!-- Named as the sidebar's menu is, by the user's name and email address. -->
                    <span class="sr-only">{{ user.name }}{{ user.email ? ` ${user.email}` : '' }}</span>
                </Button>
            </template>
        </DropdownMenuTrigger>
        <!-- WebKit lays an open menu out as an item of the top bar's row of actions, which keeps its width after the
             menu closes, so the topbar's menu renders outside the row. -->
        <DropdownMenuContent
            class="min-w-56"
            :side="placement === 'topbar' || overPage ? 'bottom' : 'inline-end'"
            align="end"
            :container="placement === 'topbar' ? body : undefined"
        >
            <template v-if="placement === 'topbar'">
                <DropdownMenuGroup>
                    <DropdownMenuLabel class="flex flex-col">
                        <span class="truncate font-medium text-foreground">{{ user.name }}</span>
                        <span v-if="user.email" class="truncate">{{ user.email }}</span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
            </template>
            <template v-if="hasHook('userMenuItemsBefore')">
                <DropdownMenuGroup><RenderHook hook="userMenuItemsBefore" /></DropdownMenuGroup>
                <DropdownMenuSeparator />
            </template>
            <template v-for="(group, index) in groups" :key="index">
                <DropdownMenuGroup>
                    <template v-for="item in group" :key="item.action?.name ?? item.url">
                        <DropdownMenuItem v-if="item.action" v-bind="looksOf(item)" @click="run(item)">
                            <Icon v-if="item.icon" :name="item.icon" />
                            {{ item.label }}
                        </DropdownMenuItem>
                        <DropdownMenuItem v-else v-bind="looksOf(item)">
                            <!-- The item draws as its link, and the link draws what the item holds. -->
                            <template #render="{ props, children }">
                                <component :is="linkOf(item).is" v-bind="{ ...props, ...linkOf(item) }">
                                    <component :is="children" />
                                </component>
                            </template>
                            <Icon v-if="item.icon" :name="item.icon" />
                            {{ item.label }}
                        </DropdownMenuItem>
                    </template>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
            </template>
            <template v-if="hasHook('userMenuItemsAfter')">
                <DropdownMenuGroup><RenderHook hook="userMenuItemsAfter" /></DropdownMenuGroup>
                <DropdownMenuSeparator />
            </template>
            <template v-if="!panel.withoutThemeSwitcher">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{{ t('layout.user_menu.appearance') }}</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                        :value="appearance"
                        @update:value="(value) => updateAppearance(value as Appearance)"
                    >
                        <DropdownMenuRadioItem value="light">
                            <AliasedIcon alias="themeSwitcherLightButton" :fallback="SunIcon" />
                            {{ t('layout.user_menu.theme.light') }}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="dark">
                            <AliasedIcon alias="themeSwitcherDarkButton" :fallback="MoonIcon" />
                            {{ t('layout.user_menu.theme.dark') }}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="system">
                            <AliasedIcon alias="themeSwitcherSystemButton" :fallback="MonitorIcon" />
                            {{ t('layout.user_menu.theme.system') }}
                        </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
            </template>
            <template v-if="panel.locales && panel.locales.length > 1">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{{ t('layout.user_menu.language') }}</DropdownMenuLabel>
                    <DropdownMenuRadioGroup :value="panel.locale" @update:value="setLocale">
                        <DropdownMenuRadioItem
                            v-for="locale in panel.locales"
                            :key="locale"
                            :value="locale"
                            :lang="locale"
                        >
                            {{ localeName(locale) }}
                        </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
            </template>
            <DropdownMenuItem @click="logout">
                <AliasedIcon alias="userMenuLogoutButton" :fallback="LogOutIcon" />
                {{ t('layout.user_menu.logout') }}
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
</template>
