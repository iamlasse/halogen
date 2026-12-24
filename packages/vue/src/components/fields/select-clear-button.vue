<script setup lang="ts">
import { XIcon } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import Button from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// A plain select and a tree have button triggers, so the clear must be a sibling of the trigger. The clear's props
// come from the select's clear primitive, whose render draws this button.
const { class: className } = defineProps<{ class?: HTMLAttributes['class'] }>();

const t = useTranslator();
</script>

<template>
    <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :aria-label="t('actions.clear')"
        :class="cn('absolute end-9 top-1/2 -translate-y-1/2 text-muted-foreground', className)"
    >
        <XIcon aria-hidden="true" class="size-4" />
    </Button>
</template>
