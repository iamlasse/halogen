<script setup lang="ts">
import type { AuthEmailVerificationPromptProps, SharedProps } from '@halogenhq/core';
import { Form, router, usePage } from '@inertiajs/vue3';
import AuthLinkButton from '@/components/auth-link-button.vue';
import SubmitButton from '@/components/submit-button.vue';
import { useTranslator } from '@/lib/i18n';

// A user whose email isn't verified sees this instead of the panel.
const props = defineProps<AuthEmailVerificationPromptProps & SharedProps>();

const page = usePage<{ panel: { path: string } }>();
const t = useTranslator();
</script>

<script lang="ts">
import { translator } from '@halogenhq/core';
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

// The page's layout: the auth card, which names the address the link went to.
export default {
    layout(props: AuthEmailVerificationPromptProps & SharedProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        return [
            AuthLayout,
            {
                title: t('auth.email_verification.title'),
                description: t('auth.email_verification.description', { email: props.email }),
            },
        ];
    },
};
</script>

<template>
    <div class="flex flex-col gap-3">
        <Form :action="`${page.props.panel.path}/verify-email`" method="post" v-slot="{ processing }">
            <SubmitButton :pending="processing" class="w-full">
                {{ t('auth.email_verification.resend') }}
            </SubmitButton>
        </Form>
        <AuthLinkButton
            @click="() => router.post(`${page.props.panel.path}/logout`, {}, { onSuccess: () => router.flushAll() })"
        >
            {{ t('layout.user_menu.logout') }}
        </AuthLinkButton>
    </div>
</template>
