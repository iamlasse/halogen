<script setup lang="ts">
import { frameDraft, type AuthLoginProps } from '@halogenhq/core';
import { Link, router, usePage } from '@inertiajs/vue3';
import { onBeforeMount, ref } from 'vue';
import AuthLink from '@/components/auth-link.vue';
import { AUTH_LINK } from '@/components/auth-link';
import { controlSurface } from '@/components/fields/control-state';
import RenderHook from '@/components/render-hook.vue';
import SubmitButton from '@/components/submit-button.vue';
import FormRenderer from '@/components/form/form-renderer.vue';
import Icon from '@/components/icon.vue';
import Button from '@/components/patterns/button.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldSeparator from '@/components/ui/field/field-separator.vue';
import { useFormSelector, useFormStore } from '@/lib/use-form-store';
import { useTranslator } from '@/lib/i18n';

// The plain login form that the page draws before the bundle runs, which posts without it.
const FRAME = 'form[data-halogen-login]';

const props = defineProps<AuthLoginProps>();

// This form takes the plain form's place, with what the user typed there and the focus of the field they were in. A
// button of the panel's social login is a plain link, since the redirect leaves the application.
const t = useTranslator();
const page = usePage<{ panel: { loginField: string } }>();
const store = useFormStore(() => ({ components: props.form.components, operation: 'create' }));
const processing = useFormSelector(store, (form) => form.processing);
const frame = ref<{ focused?: string }>();

// Before this form's first draw, so that nothing typed while it renders is lost: the plain form is read, and goes.
const takeFrame = () => {
    const plain = document.querySelector<HTMLFormElement>(FRAME);
    if (!plain) return;
    const active = document.activeElement;
    frame.value = {
        focused: active instanceof HTMLInputElement && plain.contains(active) ? active.name : undefined,
    };
    const { fields } = store.getSnapshot();
    for (const [name, value] of Object.entries(frameDraft(new FormData(plain), page.props.panel.loginField))) {
        if (fields.some((field) => field.name === name)) store.setValue(name, value);
    }
    plain.closest('[data-halogen-shell]')?.remove();
};
onBeforeMount(takeFrame);

const submit = () => store.submit('post', props.url, { onSuccess: () => router.flushAll() });
</script>

<template>
    <RenderHook hook="loginFormBefore" />
    <form novalidate @submit.prevent="submit">
        <FieldGroup>
            <FormRenderer :store :resource-url="url" :columns="form.columns" :autofocus="frame?.focused" />
            <SubmitButton :pending="processing" class="w-full">
                {{ t('auth.login.actions.login') }}
            </SubmitButton>
            <AuthLink v-if="requestPasswordResetUrl" :href="requestPasswordResetUrl">
                {{ t('auth.login.forgot_password') }}
            </AuthLink>
        </FieldGroup>
    </form>
    <!-- The separator carries negative margins, made to sit inside a flex gap, and as this block's first child its top
         one joins the block's own margin (16 - 8), where a flex gap counts its bottom one (16 - 8): either way the
         "Or" keeps 8px from the link above and the button below. -->
    <div v-if="socialProviders?.length" class="mt-4 flex flex-col gap-4">
        <FieldSeparator>{{ t('auth.login.or') }}</FieldSeparator>
        <Button v-for="provider in socialProviders" :key="provider.name" variant="outline" :class="controlSurface">
            <template #render="{ props }">
                <a v-bind="props" :href="provider.url">
                    <Icon v-if="provider.icon" :name="provider.icon" />
                    {{ t('auth.login.continue_with', { provider: provider.label }) }}
                </a>
            </template>
        </Button>
    </div>
    <p v-if="registrationUrl" class="mt-5 text-center text-sm text-muted-foreground">
        {{ t('auth.login.no_account') }}
        <Link :href="registrationUrl" :class="AUTH_LINK">{{ t('auth.login.sign_up') }}</Link>
    </p>
    <RenderHook hook="loginFormAfter" />
</template>

<script lang="ts">
import { loginLabel, translator } from '@halogenhq/core';
import type { LayoutProps } from '@/types';
import AuthLayout from '@/layouts/auth-layout.vue';

// The page's layout: the auth card, whose description names the field the panel logs in by.
export default {
    layout(props: AuthLoginProps & LayoutProps): [typeof AuthLayout, LayoutProps] {
        const t = translator(props);
        return [
            AuthLayout,
            {
                title: t('auth.login.title'),
                description: t('auth.login.description', {
                    login: loginLabel(props.panel.loginField, t).toLowerCase(),
                }),
            },
        ];
    },
};
</script>
