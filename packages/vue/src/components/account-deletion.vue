<script setup lang="ts">
import { afterVisits } from '@halogenhq/core';
import type { AccountDeletionState } from '@/components/account-deletion';
import { router, usePage } from '@inertiajs/vue3';
import { InfoIcon } from '@lucide/vue';
import { ref, watch } from 'vue';
import { sectionId } from '@/components/fields/section.vue';
import ConfirmDialog from '@/components/confirm-dialog.vue';
import Section from '@/components/patterns/section.vue';
import Button from '@/components/patterns/button.vue';
import Alert from '@/components/ui/alert/alert.vue';
import AlertDescription from '@/components/ui/alert/alert-description.vue';
import { useTranslator } from '@/lib/i18n';

// The confirm page returns to the profile with it, which opens the dialog again.
const RESUME = 'delete_account';

// A user who hasn't confirmed it's them recently goes to the confirm page first. A denied user sees the reason in
// place of the button.
const { state } = defineProps<{ state: AccountDeletionState }>();

const page = usePage<{ url: string }>();
const t = useTranslator();
const confirming = ref(false);

// Back from the confirm page, the dialog opens again, and the URL drops the query in place, so that a reload or a
// step through the history doesn't open it once more. The URL changes once the visit that brought the page ends.
watch(
    () => [page.props.url, state.denial] as const,
    ([url, denial]) => {
        const current = new URL(url, window.location.origin);
        if (denial || !current.searchParams.has(RESUME)) return;
        confirming.value = true;
        current.searchParams.delete(RESUME);
        let left = false;
        void afterVisits().then(() => {
            if (left) return;
            router.replace({
                url: current.pathname + current.search + current.hash,
                preserveScroll: true,
                preserveState: true,
            });
        });
        return () => {
            left = true;
        };
    },
    { immediate: true },
);

const remove = () => router.delete(state.url, { preserveScroll: true });
</script>

<template>
    <Section
        :id="sectionId(t('auth.account_deletion.title'))"
        aside
        :title="t('auth.account_deletion.title')"
        :description="t('auth.account_deletion.description')"
    >
        <Alert v-if="state.denial" role="note">
            <InfoIcon aria-hidden="true" />
            <AlertDescription>{{ state.denial }}</AlertDescription>
        </Alert>
        <div v-else class="flex gap-2">
            <Button variant="danger" tinted @click="confirming = true">
                {{ t('auth.account_deletion.action') }}
            </Button>
        </div>
        <ConfirmDialog
            :open="confirming"
            :title="t('auth.account_deletion.confirm.title')"
            :description="t('auth.account_deletion.confirm.description')"
            :submit="t('auth.account_deletion.action')"
            danger
            @close="confirming = false"
            @confirm="remove"
        />
    </Section>
</template>
