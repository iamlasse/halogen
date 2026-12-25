<script setup lang="ts">
import { colorClass } from '@halogenhq/core';
import { usePage } from '@inertiajs/vue3';
import { CopyIcon, DownloadIcon } from '@lucide/vue';
import { computed, ref } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import Button from '@/components/ui/button.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogFooter from '@/components/ui/dialog/dialog-footer.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// Turning the authenticator app on, or replacing the codes, flashes them as `recoveryCodes`. Clicking away doesn't
// close the dialog, since the server never shows them again.
const page = usePage();
const t = useTranslator();

// The flash is the page's own, beside its props, as Inertia hands it.
const codes = computed(() => (page.flash as { recoveryCodes?: string[] | null }).recoveryCodes);
const text = computed(() => (codes.value ?? []).join('\n'));
// The codes the user says they saved, which closes the dialog once they are the ones it shows.
const saved = ref<string[] | null>(null);
const open = computed(() => !!codes.value?.length && saved.value !== codes.value);

const download = () => {
    const url = URL.createObjectURL(new Blob([`${text.value}\n`], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'recovery-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
};
</script>

<template>
    <ResponsiveDialog v-if="codes?.length" :open :close-on-outside-press="false">
        <DialogContent class="responsive-dialog modal" :show-close-button="false">
            <DialogHeader>
                <DialogTitle>{{ t('auth.multi_factor.recovery_codes.title') }}</DialogTitle>
                <DialogDescription>{{ t('auth.multi_factor.recovery_codes.description') }}</DialogDescription>
            </DialogHeader>
            <ul class="grid grid-cols-2 gap-2 rounded-md bg-muted p-4 font-mono text-sm">
                <li v-for="code in codes" :key="code">{{ code }}</li>
            </ul>
            <DialogFooter>
                <Button variant="outline" :class="cn('h-control', controlSurface)" @click="copyText(text, t)">
                    <CopyIcon data-icon="inline-start" aria-hidden="true" />
                    {{ t('auth.multi_factor.recovery_codes.copy') }}
                </Button>
                <Button variant="outline" :class="cn('h-control', controlSurface)" @click="download">
                    <DownloadIcon data-icon="inline-start" aria-hidden="true" />
                    {{ t('auth.multi_factor.recovery_codes.download') }}
                </Button>
                <Button :class="cn('h-control', colorClass('primary', 'solid'))" @click="saved = codes ?? null">
                    {{ t('auth.multi_factor.recovery_codes.saved') }}
                </Button>
            </DialogFooter>
        </DialogContent>
    </ResponsiveDialog>
</template>
