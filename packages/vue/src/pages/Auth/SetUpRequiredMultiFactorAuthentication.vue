<script setup lang="ts">
import { translator, type AuthSetUpRequiredMultiFactorAuthenticationProps } from '@halogenhq/core';
import { colorClass } from '@halogenhq/core';
import { Link, router, usePage } from '@inertiajs/vue3';
import AuthLinkButton from '@/components/auth-link-button.vue';
import MultiFactorAuthentication from '@/components/multi-factor-authentication.vue';
import Button from '@/components/patterns/button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// A user whom the panel requires a second factor of sees this until they turn one on.
defineProps<AuthSetUpRequiredMultiFactorAuthenticationProps>();

const page = usePage<{ panel: { path: string } }>();
const t = useTranslator();

const logout = () => router.post(`${page.props.panel.path}/logout`, {}, { onSuccess: () => router.flushAll() });
</script>

<template>
    <div class="flex flex-col gap-3">
        <MultiFactorAuthentication :state="multiFactorAuthentication" variant="flat" />
        <Button v-if="continueUrl" :class="cn('h-control w-full', colorClass('primary', 'solid'))">
            <template #render="{ props }">
                <Link v-bind="props" :href="continueUrl">{{ t('auth.multi_factor.set_up.continue') }}</Link>
            </template>
        </Button>
        <AuthLinkButton v-else @click="logout">{{ t('layout.user_menu.logout') }}</AuthLinkButton>
    </div>
</template>

<script lang="ts">
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

export default {
    layout(props: AuthSetUpRequiredMultiFactorAuthenticationProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        return [
            AuthLayout,
            { title: t('auth.multi_factor.set_up.title'), description: t('auth.multi_factor.set_up.description') },
        ];
    },
};
</script>
