<script setup lang="ts">
import type { AuthLoginProps } from '@halogenhq/core';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import AuthLayout from '@/layouts/auth-layout.vue';
import Login from '@/pages/Auth/Login.vue';

// The page's props, as the server gives them: the panel's login form, a registration, a reset and one social login.
const props = {
    form: {
        components: [
            { component: 'TextInput', name: 'email', label: 'Email address', required: true, autofocus: true },
            {
                component: 'TextInput',
                name: 'password',
                label: 'Password',
                required: true,
                type: 'password',
                revealable: true,
            },
            { component: 'Checkbox', name: 'remember', label: 'Remember me' },
        ],
    },
    url: '/admin/login',
    registrationUrl: '/admin/register',
    requestPasswordResetUrl: '/admin/forgot-password',
    socialProviders: [{ name: 'acme', label: 'Acme', url: '/admin/auth/acme', icon: 'globe' }],
} as unknown as AuthLoginProps;

// The plain login form that the server draws before the bundle runs, as a user mid-typing leaves it: an address typed,
// the password being typed, "remember me" ticked. It sits outside the app, as the server's HTML does, and only the page
// takes it away: the page mounts after it, as the bundle arrives after the HTML.
const plainForm = () => {
    const shell = document.createElement('div');
    shell.dataset.halogenShell = 'auth';
    shell.className = 'text-sm text-muted-foreground';
    shell.append('The plain form the server drew: ');
    const form = document.createElement('form');
    form.dataset.halogenLogin = '';
    const inputs: [string, Partial<HTMLInputElement>][] = [
        ['email', { value: 'lasse@example.com' }],
        ['password', { type: 'password', value: 'hunt' }],
        ['remember', { type: 'checkbox', checked: true }],
    ];
    for (const [name, attrs] of inputs)
        Object.assign(form.appendChild(document.createElement('input')), { name, ...attrs });
    shell.append(form);
    return shell;
};

const arrived = ref(false);
// A turn later: other parts of the scene take the focus as they mount, and the bundle does arrive after the HTML.
onMounted(() => {
    setTimeout(() => {
        document.body.append(plainForm());
        document.querySelector<HTMLInputElement>('[data-halogen-login] [name="password"]')?.focus();
        arrived.value = true;
    }, 0);
});
onBeforeUnmount(() => document.querySelector('[data-halogen-shell]')?.remove());
</script>

<template>
    <div v-if="arrived" data-halogen-login-page class="w-full">
        <AuthLayout title="Log in" description="Log in to The Forge with your email address.">
            <Login v-bind="props" />
        </AuthLayout>
    </div>
    <p v-else class="text-sm text-muted-foreground">The login page mounts as the bundle arrives…</p>
</template>
