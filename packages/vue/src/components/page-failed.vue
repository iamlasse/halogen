<script setup lang="ts">
import { CircleAlertIcon } from '@lucide/vue';
import Button from '@/components/patterns/button.vue';
import EmptyState from '@/components/patterns/empty-state.vue';
import { useTranslator } from '@/lib/i18n';

// In the place of a page's content that threw as it drew. The panel around it goes on.
const t = useTranslator();

const emit = defineEmits<{ retry: [] }>();

const reload = () => window.location.reload();
</script>

<template>
    <div role="alert">
        <EmptyState icon :title="t('errors.page_failed')" :description="t('errors.descriptions.page_failed')">
            <template #icon><CircleAlertIcon /></template>
            <template #actions>
                <Button variant="outline" @click="reload">
                    {{ t('errors.actions.reload') }}
                </Button>
                <Button @click="emit('retry')">{{ t('errors.actions.retry') }}</Button>
            </template>
        </EmptyState>
    </div>
</template>
