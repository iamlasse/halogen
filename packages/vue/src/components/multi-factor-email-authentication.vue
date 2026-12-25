<script setup lang="ts">
import type { EmailAuthenticationState } from '@halogenhq/core';
import { Form, router } from '@inertiajs/vue3';
import { MailIcon } from '@lucide/vue';
import { ref } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import FactorRow from '@/components/multi-factor-factor.vue';
import ConfirmDialog from '@/components/multi-factor-confirm-dialog.vue';
import SubmitButton from '@/components/submit-button.vue';
import MultiFactorCodeField from '@/components/multi-factor-code-field.vue';
import { VISIT } from '@/components/multi-factor-visit';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// Turning them on takes a code mailed for it, which opening the dialog asks for.
const { base, email } = defineProps<{ base: string; email: EmailAuthenticationState }>();

const t = useTranslator();
const dialog = ref<'enable' | 'disable' | null>(null);
const close = () => (dialog.value = null);
const send = () => void router.post(`${base}/email/codes`, {}, VISIT);

// Asks for the code the mail brought, or takes the factor off after a confirmation.
const enable = () => {
    dialog.value = 'enable';
    send();
};
</script>

<template>
    <FactorRow
        :title="t('auth.multi_factor.email.label')"
        :description="t('auth.multi_factor.email.description')"
        :state="email.isEnabled ? 'on' : 'off'"
    >
        <template #icon>
            <MailIcon class="size-4" />
        </template>
        <Button
            v-if="email.isEnabled"
            variant="outline"
            :class="cn('h-control', controlSurface)"
            @click="dialog = 'disable'"
        >
            {{ t('auth.multi_factor.disable') }}
        </Button>
        <Button v-else variant="outline" :class="cn('h-control', controlSurface)" @click="enable">
            {{ t('auth.multi_factor.enable') }}
        </Button>
    </FactorRow>

    <ResponsiveDialog :open="dialog === 'enable'" @update:open="(next: boolean) => !next && close()">
        <DialogContent class="responsive-dialog modal sm:max-w-md!">
            <DialogHeader>
                <DialogTitle>{{ t('auth.multi_factor.email.label') }}</DialogTitle>
                <DialogDescription>{{ t('auth.multi_factor.email.enter_code') }}</DialogDescription>
            </DialogHeader>
            <Form
                :action="`${base}/email`"
                method="post"
                :options="VISIT"
                reset-on-error
                @success="close"
                v-slot="{ errors, processing }"
            >
                <FieldGroup>
                    <MultiFactorCodeField :length="email.codeLength" :error="errors.code" :disabled="processing" />
                    <SubmitButton :pending="processing" class="w-full">{{
                        t('auth.multi_factor.enable')
                    }}</SubmitButton>
                    <Button variant="link" class="link-underline" @click="send">
                        {{ t('auth.multi_factor.challenge.resend') }}
                    </Button>
                </FieldGroup>
            </Form>
        </DialogContent>
    </ResponsiveDialog>
    <ConfirmDialog
        :open="dialog === 'disable'"
        :title="t('auth.multi_factor.email.disable_heading')"
        :description="t('auth.multi_factor.email.disable_description')"
        :submit="t('auth.multi_factor.disable')"
        danger
        :confirm="() => router.delete(`${base}/email`, VISIT)"
        :close="close"
    />
</template>
