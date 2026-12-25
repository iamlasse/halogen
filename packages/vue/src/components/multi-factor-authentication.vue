<script setup lang="ts">
import type { MultiFactorAuthenticationState } from '@halogenhq/core';
import type { SectionVariant } from '@/components/patterns/section.vue';
import { computed } from 'vue';
import { usePanel } from '@/lib/panel-context';
import FactorRow from '@/components/multi-factor-factor.vue';
import HostedProvider from '@/components/multi-factor-hosted-provider.vue';
import AppAuthentication from '@/components/multi-factor-app-authentication.vue';
import EmailAuthentication from '@/components/multi-factor-email-authentication.vue';
import Passkeys from '@/components/multi-factor-passkeys.vue';
import RecoveryCodesDialog from '@/components/recovery-codes-dialog.vue';
import Section from '@/components/patterns/section.vue';
import { useTranslator } from '@/lib/i18n';

// Every change leads a user who hasn't confirmed it's them recently to the confirm page first, which returns here. A
// code only proves that an app or a mailbox works, as it's turned on. The set-up page draws it `flat`, inside its own
// card.
const { state, variant, aside } = defineProps<{
    state: MultiFactorAuthenticationState;
    variant?: SectionVariant;
    // Beside its heading, as the profile's sections are.
    aside?: boolean;
}>();

const panel = usePanel();
const t = useTranslator();
const base = computed(() => `${panel.value.path}/multi-factor-authentication`);

const description = computed(() =>
    state.isRequired
        ? `${t('auth.multi_factor.description')} ${t('auth.multi_factor.is_required')}`
        : t('auth.multi_factor.description'),
);
</script>

<template>
    <Section :variant :aside :title="t('auth.multi_factor.title')" :description="description">
        <div class="flex flex-col divide-y">
            <AppAuthentication v-if="state.app" :base="base" :app="state.app" :confirm-url="state.confirmUrl" />
            <EmailAuthentication v-if="state.email" :base="base" :email="state.email" />
            <Passkeys v-if="state.passkeys" :base="base" :passkeys="state.passkeys" :confirm-url="state.confirmUrl" />
            <HostedProvider v-for="provider in state.providers ?? []" :key="provider.id" :base="base" :provider />
        </div>
        <RecoveryCodesDialog />
    </Section>
</template>
