<script setup lang="ts">
import { colorClass, type AuthConfirmPasswordProps } from '@halogenhq/core';
import { Form, Link, router, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import AuthLink from '@/components/auth-link.vue';
import AuthLinkButton from '@/components/auth-link-button.vue';
import MultiFactorCodeField from '@/components/multi-factor-code-field.vue';
import PasskeyConfirmation from '@/components/passkey-confirmation.vue';
import RecoveryCodeField from '@/components/recovery-code-field.vue';
import SubmitButton from '@/components/submit-button.vue';
import Button from '@/components/patterns/button.vue';
import { controlSurface, fieldSurface } from '@/components/fields/control-state';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import FieldSeparator from '@/components/ui/field/field-separator.vue';
import Input from '@/components/ui/input.vue';
import { cn } from '@/lib/cn';
import { useRecoveryCode } from '@/lib/use-recovery-code';
import { useTranslator } from '@/lib/i18n';

// A logged-in user confirms it's them before an action that requires it. The server then returns to the page that the
// action ran from, as "Cancel" does. A user with neither a password nor a second factor logs in again instead.
const props = defineProps<AuthConfirmPasswordProps>();

const page = usePage<{ panel: { path: string } }>();
const t = useTranslator();
const [recovery, setRecovery] = useRecoveryCode();

const provider = computed(
    () => props.providers.find((candidate) => candidate.id === props.provider) ?? props.providers[0],
);
const others = computed(() => props.providers.filter((candidate) => candidate.id !== provider.value?.id));
const input = computed(() => (recovery.value ? undefined : provider.value?.input));

const logout = () => router.post(`${page.props.panel.path}/logout`, {}, { onSuccess: () => router.flushAll() });
const resend = () => router.post(props.resendUrl ?? '', {}, { preserveScroll: true, preserveState: true });
// The same page, asking for another factor.
const methodHref = (id: string) => `${props.url}?${new URLSearchParams({ provider: id })}`;
</script>

<template>
    <div class="flex flex-col gap-6">
        <Button
            v-if="!provider && !hasPassword"
            :class="cn('h-control w-full', colorClass('primary', 'solid'))"
            @click="logout"
        >
            {{ t('auth.password_confirmation.log_in_again') }}
        </Button>
        <PasskeyConfirmation
            v-else-if="!recovery && input?.type === 'passkey'"
            :url
            :provider="provider!.id"
            :options="passkeyOptions"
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
                <RecoveryCodeField v-if="recovery" :error="errors.recovery_code" :disabled="processing" />
                <template v-else-if="input?.type === 'code'">
                    <input type="hidden" name="provider" :value="provider!.id" />
                    <MultiFactorCodeField :length="input.length" :error="errors.code" :disabled="processing" />
                </template>
                <Field v-else :data-invalid="!!errors.password">
                    <FieldLabel for="confirm-password">
                        {{ t('auth.password_confirmation.fields.password') }}
                    </FieldLabel>
                    <Input
                        id="confirm-password"
                        name="password"
                        type="password"
                        autocomplete="current-password"
                        autofocus
                        required
                        :disabled="processing"
                        :aria-invalid="!!errors.password"
                        :class="fieldSurface"
                    />
                    <FieldError>{{ errors.password }}</FieldError>
                </Field>
                <SubmitButton :pending="processing" class="w-full">
                    {{ t('auth.password_confirmation.action') }}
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
        <!-- The separator's gap counts its negative bottom margin, as the login page's does, so the heading keeps clear
             of the button under it. -->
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
        <AuthLink :href="cancelUrl">{{ t('actions.cancel') }}</AuthLink>
    </div>
</template>

<script lang="ts">
import { translator, type MessageKey } from '@halogenhq/core';
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

// Of each built-in second factor. A host's provider gets the general wording.
const DESCRIPTIONS: Record<string, MessageKey> = {
    app: 'auth.multi_factor.challenge.app',
    email: 'auth.multi_factor.challenge.email',
    passkey: 'auth.multi_factor.challenge.passkey',
};

export default {
    layout(props: AuthConfirmPasswordProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        const description = (
            props.provider == null
                ? props.hasPassword
                    ? 'auth.password_confirmation.description'
                    : 'auth.password_confirmation.no_password'
                : Object.hasOwn(DESCRIPTIONS, props.provider)
                  ? DESCRIPTIONS[props.provider]
                  : 'auth.multi_factor.challenge.code'
        ) as MessageKey;
        return [AuthLayout, { title: t('auth.password_confirmation.title'), description: t(description) }];
    },
};
</script>
