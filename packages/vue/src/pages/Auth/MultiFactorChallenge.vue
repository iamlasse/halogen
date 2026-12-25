<script setup lang="ts">
import { translator, type AuthMultiFactorChallengeProps, type MessageKey } from '@halogenhq/core';
import { Form, Link, router, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import AuthLink from '@/components/auth-link.vue';
import AuthLinkButton from '@/components/auth-link-button.vue';
import { controlSurface } from '@/components/fields/control-state';
import MultiFactorCodeField from '@/components/multi-factor-code-field.vue';
import PasskeyConfirmation from '@/components/passkey-confirmation.vue';
import RecoveryCodeField from '@/components/recovery-code-field.vue';
import SubmitButton from '@/components/submit-button.vue';
import Button from '@/components/patterns/button.vue';
import FieldSeparator from '@/components/ui/field/field-separator.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import { cn } from '@/lib/cn';
import { useRecoveryCode } from '@/lib/use-recovery-code';
import { useTranslator } from '@/lib/i18n';

// The second step of a login, or of a session that logged in elsewhere. The way out leads back to the login, or logs
// the session out.
const props = defineProps<AuthMultiFactorChallengeProps>();

const page = usePage<{ panel: { path: string } }>();
const t = useTranslator();
const [recovery, setRecovery] = useRecoveryCode();

const provider = computed(
    () => props.providers.find((candidate) => candidate.id === props.provider) ?? props.providers[0],
);
const others = computed(() => props.providers.filter((candidate) => candidate.id !== provider.value?.id));
// A passkey asks the browser, where a code or a recovery code are typed.
const passkey = computed(() => !recovery.value && provider.value?.input.type === 'passkey');
const typed = computed(() => recovery.value || provider.value?.input.type !== 'code');

const logout = () => router.post(`${page.props.panel.path}/logout`, {}, { onSuccess: () => router.flushAll() });
const resend = () => router.post(props.resendUrl ?? '', {}, { preserveScroll: true, preserveState: true });
// The same challenge, asking for another factor.
const methodHref = (id: string) => `${props.url}?${new URLSearchParams({ provider: id })}`;
</script>

<template>
    <div class="flex flex-col gap-6">
        <PasskeyConfirmation
            v-if="passkey && provider"
            :url
            :provider="provider.id"
            :options="passkeyOptions"
            :visit="{ preserveState: true }"
        />
        <Form
            v-else
            :action="url"
            method="post"
            reset-on-error
            @success="() => router.flushAll()"
            v-slot="{ errors, processing }"
        >
            <FieldGroup>
                <input type="hidden" name="provider" :value="provider?.id ?? ''" />
                <RecoveryCodeField v-if="typed" :error="errors.recovery_code" :disabled="processing" />
                <MultiFactorCodeField
                    v-else-if="provider?.input.type === 'code'"
                    :length="provider.input.length"
                    :error="errors.code"
                    :disabled="processing"
                />
                <SubmitButton :pending="processing" class="w-full">
                    {{ t('auth.multi_factor.challenge.verify') }}
                </SubmitButton>
            </FieldGroup>
        </Form>
        <div v-if="(!recovery && resendUrl) || hasRecovery" class="flex flex-col items-center gap-2">
            <AuthLinkButton v-if="!recovery && resendUrl" @click="resend">
                {{ t('auth.multi_factor.challenge.resend') }}
            </AuthLinkButton>
            <AuthLinkButton v-if="hasRecovery" @click="setRecovery(!recovery)">
                {{
                    t(
                        recovery
                            ? 'auth.multi_factor.challenge.use_code'
                            : 'auth.multi_factor.challenge.use_recovery_code',
                    )
                }}
            </AuthLinkButton>
        </div>
        <!-- The separator's gap counts its negative bottom margin, as the confirm page's does. -->
        <nav
            v-if="others.length > 0"
            :aria-label="t('auth.multi_factor.challenge.methods')"
            class="flex flex-col gap-4"
        >
            <FieldSeparator>{{ t('auth.multi_factor.challenge.methods') }}</FieldSeparator>
            <Button v-for="other in others" :key="other.id" variant="outline" :class="cn('h-control', controlSurface)">
                <template #render="{ props: link }">
                    <Link v-bind="link" :href="methodHref(other.id)" replace @click="setRecovery(false)">
                        {{ other.label }}
                    </Link>
                </template>
            </Button>
        </nav>
        <AuthLinkButton v-if="isLoggedIn" @click="logout">{{ t('layout.user_menu.logout') }}</AuthLinkButton>
        <AuthLink v-else :href="loginUrl">{{ t('auth.multi_factor.challenge.back') }}</AuthLink>
    </div>
</template>

<script lang="ts">
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

// Of each built-in provider. A host's provider gets the general wording.
const DESCRIPTIONS: Record<string, MessageKey> = {
    app: 'auth.multi_factor.challenge.app',
    email: 'auth.multi_factor.challenge.email',
    passkey: 'auth.multi_factor.challenge.passkey',
};

export default {
    layout(props: AuthMultiFactorChallengeProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        const description = (
            Object.hasOwn(DESCRIPTIONS, props.provider ?? '')
                ? DESCRIPTIONS[props.provider ?? '']
                : 'auth.multi_factor.challenge.code'
        ) as MessageKey;
        return [AuthLayout, { title: t('auth.multi_factor.challenge.title'), description: t(description) }];
    },
};
</script>
