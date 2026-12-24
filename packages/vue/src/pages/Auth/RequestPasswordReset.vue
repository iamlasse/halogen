<script setup lang="ts">
import { translator, type AuthRequestPasswordResetProps } from '@halogenhq/core';
import RenderHook from '@/components/render-hook.vue';
import AuthLink from '@/components/auth-link.vue';
import SubmitButton from '@/components/submit-button.vue';
import FormRenderer from '@/components/form/form-renderer.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import { useFormSelector, useFormStore } from '@/lib/use-form-store';
import { useTranslator } from '@/lib/i18n';

// The answer is the same toast whether or not an account matches, so that the page doesn't tell who has one.
const props = defineProps<AuthRequestPasswordResetProps>();

const t = useTranslator();
const store = useFormStore(() => ({ components: props.form.components, operation: 'create' }));
const processing = useFormSelector(store, (form) => form.processing);

const submit = () => store.submit('post', props.url);
</script>

<template>
    <RenderHook hook="requestPasswordResetFormBefore" />
    <form novalidate @submit.prevent="submit">
        <FieldGroup>
            <FormRenderer :store :resource-url="url" :columns="form.columns" />
            <SubmitButton :pending="processing" class="w-full">
                {{ t('auth.password_reset.request.action') }}
            </SubmitButton>
            <AuthLink :href="loginUrl">{{ t('auth.password_reset.request.back') }}</AuthLink>
        </FieldGroup>
    </form>
    <RenderHook hook="requestPasswordResetFormAfter" />
</template>

<script lang="ts">
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

export default {
    layout(props: AuthRequestPasswordResetProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        return [
            AuthLayout,
            {
                title: t('auth.password_reset.request.title'),
                description: t('auth.password_reset.request.description', {
                    login: t('auth.login.fields.email').toLowerCase(),
                }),
            },
        ];
    },
};
</script>
