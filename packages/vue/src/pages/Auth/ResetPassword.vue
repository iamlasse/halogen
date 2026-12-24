<script setup lang="ts">
import { colorClass, translator, type AuthResetPasswordProps } from '@halogenhq/core';
import { Link } from '@inertiajs/vue3';
import { computed } from 'vue';
import RenderHook from '@/components/render-hook.vue';
import SubmitButton from '@/components/submit-button.vue';
import FormRenderer from '@/components/form/form-renderer.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import Button from '@/components/patterns/button.vue';
import { useFormSelector, useFormStore } from '@/lib/use-form-store';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The emailed link gives the address, which shows read-only. A link that expired offers a new one instead.
const props = defineProps<AuthResetPasswordProps>();

const t = useTranslator();
const store = useFormStore(() => ({
    components: props.form.components,
    operation: 'create',
    record: { email: props.email },
}));
const processing = useFormSelector(store, (form) => form.processing);
const expired = computed(() => !!props.isExpired);

// The emailed link's token and the address it was sent to ride beside the new password.
const submit = () =>
    store.submit('post', props.url, undefined, (values) => ({ ...values, token: props.token, email: props.email }));
</script>

<template>
    <Button v-if="expired" :class="cn('h-control w-full', colorClass('primary', 'solid'))">
        <template #render="link">
            <Link v-bind="link.props" :href="requestPasswordResetUrl">
                {{ t('auth.password_reset.expired.action') }}
            </Link>
        </template>
    </Button>
    <template v-else>
        <RenderHook hook="resetPasswordFormBefore" />
        <form novalidate @submit.prevent="submit">
            <FieldGroup>
                <FormRenderer :store :resource-url="url" :columns="form.columns" />
                <SubmitButton :pending="processing" class="w-full">
                    {{ t('auth.password_reset.reset.action') }}
                </SubmitButton>
            </FieldGroup>
        </form>
        <RenderHook hook="resetPasswordFormAfter" />
    </template>
</template>

<script lang="ts">
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

export default {
    layout(props: AuthResetPasswordProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        return [
            AuthLayout,
            props.isExpired
                ? {
                      title: t('auth.password_reset.expired.title'),
                      description: t('auth.password_reset.expired.description'),
                  }
                : {
                      title: t('auth.password_reset.reset.title'),
                      description: t('auth.password_reset.reset.description'),
                  },
        ];
    },
};
</script>
