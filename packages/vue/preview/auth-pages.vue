<script setup lang="ts">
import type {
    AuthConfirmPasswordProps,
    AuthRegisterProps,
    AuthRequestPasswordResetProps,
    AuthResetPasswordProps,
} from '@halogenhq/core';
import Register from '@/pages/Auth/Register.vue';
import RequestPasswordReset from '@/pages/Auth/RequestPasswordReset.vue';
import ResetPassword from '@/pages/Auth/ResetPassword.vue';
import ConfirmPassword from '@/pages/Auth/ConfirmPassword.vue';

// The harness's stylesheet holds only the classes the package's sources name, so the fixture's own layout rides in
// inline styles.
const ROW = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '1rem' };
const CARD = { width: '20rem', borderRadius: '0.75rem', border: '1px solid var(--border)', padding: '1rem' };

// The auth card's other small forms, as the server gives their props: a sign-up, the request for a reset link, and the
// reset itself, whole and as an expired link shows it. Each draws in a box the auth card's width.
const field = (name: string, label: string, extra: object = {}) => ({ component: 'TextInput', name, label, ...extra });

const register = {
    form: {
        components: [
            field('name', 'Name', { autocomplete: 'name' }),
            field('email', 'Email address', { type: 'email', autocomplete: 'email' }),
            field('password', 'Password', { type: 'password', revealable: true, autocomplete: 'new-password' }),
        ],
    },
    url: '/admin/register',
    loginUrl: '/admin/login',
} as unknown as AuthRegisterProps;

const request = {
    form: { components: [field('email', 'Email address', { type: 'email' })] },
    url: '/admin/forgot-password',
    loginUrl: '/admin/login',
} as unknown as AuthRequestPasswordResetProps;

const reset = {
    form: {
        components: [
            field('password', 'New password', { type: 'password', revealable: true, autocomplete: 'new-password' }),
        ],
    },
    url: '/admin/reset-password',
    token: 'a-link-token',
    email: 'lasse@example.com',
    isExpired: false,
    requestPasswordResetUrl: '/admin/forgot-password',
} as unknown as AuthResetPasswordProps;
const expired = { ...reset, isExpired: true } as AuthResetPasswordProps;

// Confirming it is the user: by password with two other factors offered, by a code, by a passkey, and with neither a
// password nor a factor, which logs in again.
const factors = [
    { id: 'app', label: 'Authenticator app', input: { type: 'code', length: 6 } },
    { id: 'email', label: 'Email code', input: { type: 'code', length: 6 } },
    { id: 'passkey', label: 'Passkey', input: { type: 'passkey' } },
];
const confirm = {
    url: '/admin/confirm-password',
    providers: factors,
    hasPassword: true,
    hasRecovery: true,
    resendUrl: '/admin/confirm-password/resend',
    cancelUrl: '/admin/settings',
} as unknown as AuthConfirmPasswordProps;
const confirmPassword = { ...confirm };
const confirmCode = { ...confirm, provider: 'app' } as AuthConfirmPasswordProps;
const confirmPasskey = {
    ...confirm,
    providers: [factors[2]],
    provider: 'passkey',
    passkeyOptions: { publicKey: { challenge: 'AAEC', timeout: 1 } },
} as unknown as AuthConfirmPasswordProps;
const confirmNeither = { ...confirm, providers: [], hasPassword: false } as AuthConfirmPasswordProps;
</script>

<template>
    <div data-halogen-auth-pages="" :style="ROW">
        <section data-halogen-page="register" :style="CARD">
            <Register v-bind="register" />
        </section>
        <section data-halogen-page="request-reset" :style="CARD">
            <RequestPasswordReset v-bind="request" />
        </section>
        <section data-halogen-page="reset" :style="CARD">
            <ResetPassword v-bind="reset" />
        </section>
        <section data-halogen-page="reset-expired" :style="CARD">
            <ResetPassword v-bind="expired" />
        </section>
        <section data-halogen-page="confirm-password" :style="CARD">
            <ConfirmPassword v-bind="confirmPassword" />
        </section>
        <section data-halogen-page="confirm-code" :style="CARD">
            <ConfirmPassword v-bind="confirmCode" />
        </section>
        <section data-halogen-page="confirm-passkey" :style="CARD">
            <ConfirmPassword v-bind="confirmPasskey" />
        </section>
        <section data-halogen-page="confirm-neither" :style="CARD">
            <ConfirmPassword v-bind="confirmNeither" />
        </section>
    </div>
</template>
