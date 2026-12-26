<script lang="ts">
import { HttpNetworkError, type HttpClient } from '@inertiajs/core';

// What the harness's fixtures ask the server for: the secret an authenticator app takes, the request a passkey ceremony
// answers, and the records a relationship cell searches as it opens (see table-cells.vue). The harness has no server;
// this answers those and nothing else.
const answer: HttpClient['request'] = async ({ url, params }) => {
    if (url.endsWith('/columns/category_id/options')) {
        const search = String(params?.search ?? '').toLowerCase();
        const categories = [
            { value: '1', label: 'Keyboards' },
            { value: '5', label: 'Headphones' },
            { value: '8', label: 'Monitors' },
            { value: '9', label: 'USB-C cables' },
        ];
        return {
            status: 200,
            headers: {},
            data: JSON.stringify(
                categories.filter(({ label }) => !search || label.toLowerCase().includes(search.toLowerCase())),
            ),
        };
    }
    if (url.endsWith('/app/create')) {
        return {
            status: 200,
            headers: {},
            data: JSON.stringify({
                url: 'otpauth://totp/The%20Forge:Lasse?secret=JBSWY3DPEHPK3PXP&issuer=The%20Forge',
                secret: 'JBSWY3DPEHPK3PXP',
            }),
        };
    }
    if (url.endsWith('/passkeys/create')) {
        return {
            status: 200,
            headers: {},
            data: JSON.stringify({
                publicKey: {
                    challenge: 'AAEC',
                    rp: { name: 'The Forge' },
                    user: { id: 'AAEC', name: 'lasse', displayName: 'Lasse' },
                    pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
                    timeout: 1,
                },
            }),
        };
    }
    throw new HttpNetworkError('The harness has no server', url);
};
</script>

<script setup lang="ts">
import type {
    Action,
    AuthMultiFactorChallengeProps,
    AuthSetUpRequiredMultiFactorAuthenticationProps,
    MultiFactorAuthenticationState,
} from '@halogenhq/core';
import { http } from '@inertiajs/vue3';
import { onMounted } from 'vue';
import MultiFactorAuthentication from '@/components/multi-factor-authentication.vue';
import MultiFactorChallenge from '@/pages/Auth/MultiFactorChallenge.vue';
import SetUpRequiredMultiFactorAuthentication from '@/pages/Auth/SetUpRequiredMultiFactorAuthentication.vue';

// The harness's stylesheet holds only the classes the package's sources name, so the fixture's own layout rides in
// inline styles, as the auth pages' fixture's does.
const ROW = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '1rem' };
const CARD = { width: '20rem', borderRadius: '0.75rem', border: '1px solid var(--border)', padding: '1rem' };
const WIDE = { ...CARD, width: '100%', boxSizing: 'border-box' as const };

const factor = { id: 'app', label: 'Authenticator app', input: { type: 'code' as const, length: 6 } };
const emailFactor = { id: 'email', label: 'Email code', input: { type: 'code' as const, length: 6 } };

// The profile's second factors, each with its own state, beside a host's own provider.
const profile: MultiFactorAuthenticationState = {
    confirmUrl: '/admin/confirm-password',
    isRequired: false,
    app: {
        isEnabled: true,
        isRecoverable: true,
        canRegenerateRecoveryCodes: true,
        recoveryCodesRemaining: 3,
        codeLength: 6,
    },
    email: { isEnabled: false, codeLength: 6 },
    passkeys: [
        { id: '1', name: 'YubiKey', createdAt: '2026-11-14T09:30:00Z', lastUsedAt: '2026-12-20T08:00:00Z' },
        { id: '2', name: 'Phone', createdAt: '2026-12-01T10:00:00Z' },
    ],
    providers: [
        {
            id: 'sms',
            label: 'Text message',
            isEnabled: true,
            actions: [{ name: 'setUp', label: 'Set up', icon: 'cog' } as unknown as Action],
        },
    ],
};

// The page a user whom the panel requires a second factor of sees: nothing on yet, and a way on.
const required = {
    multiFactorAuthentication: {
        ...profile,
        isRequired: true,
        app: { ...profile.app, isEnabled: false, isRecoverable: false, recoveryCodesRemaining: 0 },
        email: { isEnabled: false, codeLength: 6 },
        passkeys: [],
    },
    continueUrl: '/admin',
};

// The login's second step: by a code, or by a passkey for a session that is logged in.
// The wire's types are wider than these literals; the cast keeps the fixture short.
const challenge = (extra: object) =>
    ({
        url: '/admin/multi-factor-challenge',
        providers: [factor, emailFactor],
        provider: 'app',
        hasRecovery: true,
        isLoggedIn: false,
        loginUrl: '/admin/login',
        ...extra,
    }) as unknown as AuthMultiFactorChallengeProps;

onMounted(() => http.setClient({ request: answer }));
</script>

<template>
    <div data-halogen-multi-factor="" :style="ROW">
        <section data-halogen-page="profile-factors" :style="WIDE">
            <MultiFactorAuthentication :state="profile" />
        </section>
        <section data-halogen-page="set-up-required" :style="CARD">
            <SetUpRequiredMultiFactorAuthentication
                v-bind="required as unknown as AuthSetUpRequiredMultiFactorAuthenticationProps"
            />
        </section>
        <section data-halogen-page="challenge-code" :style="CARD">
            <MultiFactorChallenge v-bind="challenge({})" />
        </section>
        <!-- A provider that sends its codes also offers to send another. -->
        <section data-halogen-page="challenge-email" :style="CARD">
            <MultiFactorChallenge
                v-bind="challenge({ provider: 'email', resendUrl: '/admin/multi-factor-challenge/resend' })"
            />
        </section>
        <section data-halogen-page="challenge-passkey" :style="CARD">
            <MultiFactorChallenge
                v-bind="
                    challenge({
                        provider: 'passkey',
                        providers: [{ id: 'passkey', label: 'Passkey', input: { type: 'passkey' as const } }, factor],
                        passkeyOptions: { publicKey: { challenge: 'AAEC' } },
                        isLoggedIn: true,
                    })
                "
            />
        </section>
    </div>
</template>
