<script setup lang="ts">
import type { AppAuthenticationState } from '@halogenhq/core';
import { router } from '@inertiajs/vue3';
import { SmartphoneIcon } from '@lucide/vue';
import { ref } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import FactorRow from '@/components/multi-factor-factor.vue';
import ConfirmDialog from '@/components/multi-factor-confirm-dialog.vue';
import AppSetUp from '@/components/multi-factor-app-set-up.vue';
import { VISIT } from '@/components/multi-factor-visit';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The authenticator app: set up from a secret and a code, turned off after a confirmation, its recovery codes
// replaced after one.
const { base, app, confirmUrl } = defineProps<{ base: string; app: AppAuthenticationState; confirmUrl: string }>();

const t = useTranslator();
const dialog = ref<'set-up' | 'regenerate' | 'disable' | null>(null);
const close = () => (dialog.value = null);
</script>

<template>
    <FactorRow
        :title="t('auth.multi_factor.app.label')"
        :description="t('auth.multi_factor.app.description')"
        :state="app.isEnabled ? 'on' : 'off'"
    >
        <template #icon>
            <SmartphoneIcon class="size-4" />
        </template>
        <!-- The codes the user has left, which a recoverable app that is on shows. -->
        <template v-if="app.isEnabled && app.isRecoverable" #details>
            <p class="text-sm text-muted-foreground">
                {{ t('auth.multi_factor.recovery_codes.remaining', { count: app.recoveryCodesRemaining }) }}
            </p>
        </template>
        <template v-if="app.isEnabled">
            <Button
                v-if="app.isRecoverable && app.canRegenerateRecoveryCodes"
                variant="outline"
                :class="cn('h-control', controlSurface)"
                @click="dialog = 'regenerate'"
            >
                {{ t('auth.multi_factor.recovery_codes.regenerate') }}
            </Button>
            <Button variant="outline" :class="cn('h-control', controlSurface)" @click="dialog = 'disable'">
                {{ t('auth.multi_factor.disable') }}
            </Button>
        </template>
        <Button v-else variant="outline" :class="cn('h-control', controlSurface)" @click="dialog = 'set-up'">
            {{ t('auth.multi_factor.app.set_up') }}
        </Button>
    </FactorRow>

    <ResponsiveDialog :open="dialog === 'set-up'" @update:open="(next: boolean) => !next && close()">
        <DialogContent class="responsive-dialog modal sm:max-w-md!">
            <AppSetUp v-if="dialog === 'set-up'" :base :length="app.codeLength" :confirm-url :done="close" />
        </DialogContent>
    </ResponsiveDialog>
    <ConfirmDialog
        :open="dialog === 'regenerate'"
        :title="t('auth.multi_factor.recovery_codes.regenerate')"
        :description="t('auth.multi_factor.recovery_codes.regenerate_description')"
        :submit="t('auth.multi_factor.recovery_codes.regenerate')"
        :confirm="() => router.post(`${base}/app/recovery-codes`, {}, VISIT)"
        :close="close"
    />
    <ConfirmDialog
        :open="dialog === 'disable'"
        :title="t('auth.multi_factor.app.disable_heading')"
        :description="t('auth.multi_factor.app.disable_description')"
        :submit="t('auth.multi_factor.disable')"
        danger
        :confirm="() => router.delete(`${base}/app`, VISIT)"
        :close="close"
    />
</template>
