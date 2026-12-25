<script setup lang="ts">
import { translator, type AuthRegisterProps } from '@halogenhq/core';
import { Link, router } from '@inertiajs/vue3';
import AuthLink from '@/components/auth-link.vue';
import { AUTH_LINK } from '@/components/auth-link';
import SubmitButton from '@/components/submit-button.vue';
import FormRenderer from '@/components/form/form-renderer.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import { useFormSelector, useFormStore } from '@/lib/use-form-store';
import { useTranslator } from '@/lib/i18n';

// A sign-up that goes through leads to the email verification prompt or to the panel.
const props = defineProps<AuthRegisterProps>();

const t = useTranslator();
const store = useFormStore(() => ({ components: props.form.components, operation: 'create' }));
const processing = useFormSelector(store, (form) => form.processing);

const submit = () => store.submit('post', props.url, { onSuccess: () => router.flushAll() });
</script>

<template>
    <form novalidate @submit.prevent="submit">
        <FieldGroup>
            <FormRenderer :store :resource-url="url" :columns="form.columns" />
            <SubmitButton :pending="processing" class="w-full">{{ t('auth.registration.action') }}</SubmitButton>
        </FieldGroup>
    </form>
    <p class="mt-5 text-center text-sm text-muted-foreground">
        {{ t('auth.registration.have_account') }}
        <Link :href="loginUrl" :class="AUTH_LINK">{{ t('auth.registration.log_in') }}</Link>
    </p>
</template>

<script lang="ts">
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

export default {
    layout(props: AuthRegisterProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        return [AuthLayout, { title: t('auth.registration.title'), description: t('auth.registration.description') }];
    },
};
</script>
