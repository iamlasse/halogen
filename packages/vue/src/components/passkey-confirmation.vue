<script setup lang="ts">
import { getPasskey, isPasskeySupported } from '@halogenhq/core/multi-factor-authentication';
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import SubmitButton from '@/components/submit-button.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';

// The passkey that confirms it is the user: the browser asks for one, and its answer posts as the code. A page
// that confirms it before an action and the login's second step both draw it.
const { url, provider, options, visit } = defineProps<{
    url: string;
    provider: string;
    options: unknown;
    // How the post visits, which each page that confirms by a passkey sets its own way.
    visit?: { preserveScroll?: boolean; preserveState?: boolean };
}>();

const t = useTranslator();
const pending = ref(false);
const error = ref<string>();
const supported = isPasskeySupported() && !!options;

const confirm = async () => {
    pending.value = true;
    const code = await getPasskey(options as { publicKey: PublicKeyCredentialRequestOptionsJSON });
    if (!code) {
        void toast({ status: 'danger', title: t('auth.multi_factor.passkey.failed') });
        pending.value = false;
        return;
    }
    router.post(
        url,
        { provider, code },
        {
            ...visit,
            onSuccess: () => router.flushAll(),
            onError: (errors) => (error.value = errors.code),
            onFinish: () => (pending.value = false),
        },
    );
};
</script>

<template>
    <FieldGroup>
        <SubmitButton v-if="supported" :pending="pending" class="w-full" @click="confirm">
            {{ t('auth.multi_factor.challenge.use_passkey') }}
        </SubmitButton>
        <p v-else class="text-center text-sm text-muted-foreground">
            {{ t('auth.multi_factor.passkey.unsupported') }}
        </p>
        <FieldError>{{ error }}</FieldError>
    </FieldGroup>
</template>
