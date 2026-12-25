<script setup lang="ts">
import type { AppAuthenticationSecret } from '@halogenhq/core';
import { Form } from '@inertiajs/vue3';
import { LoaderCircleIcon, CopyIcon } from '@lucide/vue';
import { computed } from 'vue';
import { controlSurface, fieldSurface } from '@/components/fields/control-state';
import MultiFactorCodeField from '@/components/multi-factor-code-field.vue';
import MultiFactorQrCode from '@/components/multi-factor-qr-code.vue';
import Button from '@/components/patterns/button.vue';
import SubmitButton from '@/components/submit-button.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Field from '@/components/ui/field/field.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import Input from '@/components/ui/input.vue';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/cn';
import { VISIT } from '@/components/multi-factor-visit';
import { useSetUp } from '@/lib/use-set-up';
import { useTranslator } from '@/lib/i18n';

// The new secret never enters the page's props.
const { base, length, confirmUrl, done } = defineProps<{
    base: string;
    length: number;
    confirmUrl: string;
    done: () => void;
}>();

const t = useTranslator();
const { data: secret, failed } = useSetUp<AppAuthenticationSecret>(`${base}/app/create`, confirmUrl);
const copyLabel = computed(() => t('auth.multi_factor.recovery_codes.copy'));
</script>

<template>
    <DialogHeader>
        <DialogTitle>{{ t('auth.multi_factor.app.label') }}</DialogTitle>
        <DialogDescription>{{ t('auth.multi_factor.app.set_up_description') }}</DialogDescription>
    </DialogHeader>
    <p v-if="failed" role="alert" class="text-sm text-destructive">
        {{ t('auth.multi_factor.app.load_failed') }}
    </p>
    <div v-else-if="!secret" class="flex justify-center py-6" aria-busy="true">
        <LoaderCircleIcon class="animate-spin text-muted-foreground" />
    </div>
    <div v-else class="flex flex-col items-center gap-4">
        <MultiFactorQrCode :text="secret.url" :label="t('auth.multi_factor.app.qr_code')" />
        <Field>
            <FieldLabel for="mfa-app-secret">{{ t('auth.multi_factor.app.secret') }}</FieldLabel>
            <div class="flex gap-2">
                <Input
                    id="mfa-app-secret"
                    :model-value="secret.secret"
                    readonly
                    :class="cn('font-mono', fieldSurface)"
                />
                <Button
                    variant="outline"
                    size="md"
                    icon-only
                    :class="cn('size-control', controlSurface)"
                    :aria-label="copyLabel"
                    @click="copyText(secret.secret, t)"
                >
                    <CopyIcon aria-hidden="true" />
                </Button>
            </div>
        </Field>
        <Form
            :action="`${base}/app`"
            method="post"
            :options="VISIT"
            reset-on-error
            class="w-full"
            @success="done"
            v-slot="{ errors, processing }"
        >
            <FieldGroup>
                <MultiFactorCodeField :length :error="errors.code" :disabled="processing" />
                <SubmitButton :pending="processing" class="w-full">{{ t('auth.multi_factor.enable') }}</SubmitButton>
            </FieldGroup>
        </Form>
    </div>
</template>
