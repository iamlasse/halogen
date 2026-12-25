<script setup lang="ts">
import { createPasskey, isPasskeySupported } from '@halogenhq/core/multi-factor-authentication';
import { router } from '@inertiajs/vue3';
import { isBlankText } from '@halogenhq/core';
import { VISIT } from '@/components/multi-factor-visit';
import { ref } from 'vue';
import { fieldSurface } from '@/components/fields/control-state';
import SubmitButton from '@/components/submit-button.vue';
import { useSetUp } from '@/lib/use-set-up';
import { toast } from '@/lib/toast';
import { useTranslator } from '@/lib/i18n';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import Input from '@/components/ui/input.vue';

// Registers the credential that the browser's ceremony answers. An answer ends its ceremony, so a refused one starts
// another.
const { base, confirmUrl, done } = defineProps<{ base: string; confirmUrl: string; done: () => void }>();

const t = useTranslator();
const name = ref('');
const pending = ref(false);
const errors = ref<Record<string, string>>({});
const supported = isPasskeySupported();
const {
    data: options,
    failed,
    reload,
} = useSetUp<Parameters<typeof createPasskey>[0]>(supported ? `${base}/passkeys/create` : null, confirmUrl);

const add = async () => {
    if (!options.value) return;
    pending.value = true;
    const credential = await createPasskey(options.value).catch(() => null);
    if (!credential) {
        void toast({ status: 'danger', title: t('auth.multi_factor.passkey.failed') });
        pending.value = false;
        return;
    }
    router.post(
        `${base}/passkeys`,
        { name: name.value, credential },
        {
            ...VISIT,
            onSuccess: done,
            // An answer ends its ceremony, so the next tries a new one.
            onError: (invalid: Record<string, string>) => {
                errors.value = invalid;
                reload();
            },
            onFinish: () => (pending.value = false),
        },
    );
};
</script>

<template>
    <DialogHeader>
        <DialogTitle>{{ t('auth.multi_factor.passkey.add') }}</DialogTitle>
        <DialogDescription>
            {{ t(supported ? 'auth.multi_factor.passkey.description' : 'auth.multi_factor.passkey.unsupported') }}
        </DialogDescription>
    </DialogHeader>
    <form v-if="supported" novalidate @submit.prevent="add">
        <FieldGroup>
            <Field :data-invalid="!!(errors.name ?? errors.credential)">
                <FieldLabel for="mfa-passkey-name">{{ t('auth.multi_factor.passkey.name') }}</FieldLabel>
                <Input
                    id="mfa-passkey-name"
                    v-model="name"
                    name="name"
                    :maxlength="255"
                    required
                    autofocus
                    :aria-invalid="!!errors.name"
                    :class="fieldSurface"
                />
                <FieldError>{{ errors.name ?? errors.credential }}</FieldError>
            </Field>
            <p v-if="failed" role="alert" class="text-sm text-destructive">
                {{ t('auth.multi_factor.passkey.load_failed') }}
            </p>
            <SubmitButton :pending="pending" :disabled="!options || isBlankText(name)" class="w-full">
                {{ t('auth.multi_factor.passkey.add') }}
            </SubmitButton>
        </FieldGroup>
    </form>
</template>
