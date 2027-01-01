<script setup lang="ts">
import type { RegisteredPasskey } from '@halogenhq/core';
import { formatDate } from '@halogenhq/core/formatted-date';
import { router } from '@inertiajs/vue3';
import { KeyRoundIcon } from '@lucide/vue';
import { ref } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import AddPasskey from '@/components/multi-factor-add-passkey.vue';
import ConfirmDialog from '@/components/multi-factor-confirm-dialog.vue';
import FactorRow from '@/components/multi-factor-factor.vue';
import { VISIT } from '@/components/multi-factor-visit';
import Button from '@/components/patterns/button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import { cn } from '@/lib/cn';
import { useFormattingLocale, useTimeZone } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

// The passkeys the user registered, each with the day it was added and the day it last let them in, one more to add,
// and one gone after a confirmation.
const { base, passkeys, confirmUrl } = defineProps<{
    base: string;
    passkeys: RegisteredPasskey[];
    confirmUrl: string;
}>();

const t = useTranslator();
const locale = useFormattingLocale();
const timeZone = useTimeZone();
const adding = ref(false);
const removing = ref<RegisteredPasskey | null>(null);

const date = (text: string) =>
    formatDate(text, { format: 'date', locale: locale.value, timeZone: timeZone.value })?.text ?? text;
// When it last let the user in, beside the day it was added.
const lastUsed = (passkey: RegisteredPasskey) =>
    passkey.lastUsedAt ? ` · ${t('auth.multi_factor.passkey.last_used', { date: date(passkey.lastUsedAt) })}` : '';
</script>

<template>
    <FactorRow
        :title="t('auth.multi_factor.passkey.label')"
        :description="t('auth.multi_factor.passkey.description')"
        :state="passkeys.length > 0 ? 'on' : 'off'"
    >
        <template #icon>
            <KeyRoundIcon class="size-4" />
        </template>
        <template v-if="passkeys.length > 0" #details>
            <ul class="mt-2 flex flex-col gap-2">
                <li
                    v-for="passkey in passkeys"
                    :key="passkey.id"
                    class="flex items-center gap-3 rounded-md border px-3 py-2"
                >
                    <div class="flex min-w-0 flex-1 flex-col">
                        <span class="truncate text-sm font-medium">{{ passkey.name }}</span>
                        <span class="text-xs text-muted-foreground">
                            {{ t('auth.multi_factor.passkey.added_on', { date: date(passkey.createdAt) })
                            }}{{ lastUsed(passkey) }}
                        </span>
                    </div>
                    <Button variant="ghost" size="sm" @click="removing = passkey">
                        {{ t('auth.multi_factor.passkey.remove') }}
                    </Button>
                </li>
            </ul>
        </template>
        <Button variant="outline" :class="cn('h-control', controlSurface)" @click="adding = true">
            {{ t('auth.multi_factor.passkey.add') }}
        </Button>
    </FactorRow>

    <ResponsiveDialog :open="adding" @update:open="(next: boolean) => (adding = next)">
        <DialogContent class="responsive-dialog modal sm:max-w-md!">
            <AddPasskey v-if="adding" :base :confirm-url :done="() => (adding = false)" />
        </DialogContent>
    </ResponsiveDialog>
    <ConfirmDialog
        :open="!!removing"
        :title="t('auth.multi_factor.passkey.remove_heading', { name: removing?.name ?? '' })"
        :description="t('auth.multi_factor.passkey.remove_description')"
        :submit="t('auth.multi_factor.passkey.remove')"
        danger
        :confirm="() => removing && router.delete(`${base}/passkeys/${encodeURIComponent(removing.id)}`, VISIT)"
        :close="() => (removing = null)"
    />
</template>
