<script setup lang="ts">
import { colorClass } from '@halogenhq/core';
import { computed } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// Asks before a change that a factor's button starts, such as turning the factor off. The action runs what was asked
// and closes.
const {
    open,
    title,
    description,
    submit,
    danger = false,
    confirm,
    close,
} = defineProps<{
    open: boolean;
    title: string;
    description: string;
    submit: string;
    danger?: boolean;
    confirm: () => void;
    close: () => void;
}>();

const t = useTranslator();
const action = computed(() => cn('h-control', colorClass(danger ? 'danger' : 'primary', 'solid')));
// The action button dismisses nothing by itself here.
const confirmAndClose = () => {
    confirm();
    close();
};
</script>

<template>
    <AlertDialog :open @update:open="(next: boolean) => !next && close()">
        <AlertDialogContent data-halogen-modal="" class="modal">
            <AlertDialogHeader>
                <AlertDialogTitle>{{ title }}</AlertDialogTitle>
                <AlertDialogDescription>{{ description }}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel :class="cn('h-control', controlSurface)">{{
                    t('actions.cancel')
                }}</AlertDialogCancel>
                <AlertDialogAction :class="action" @click="confirmAndClose">
                    {{ submit }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
