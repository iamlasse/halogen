<script setup lang="ts">
import { useIsBelow } from '@/lib/use-breakpoint';
import { useCoversWindowBottom } from '@/lib/use-covers-window-bottom';
import Dialog from '@/components/ui/dialog/dialog.vue';

const { open } = defineProps<{ open: boolean }>();

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

// A dialog centred in the window from `sm` up, and a bottom sheet below it.
const sheet = useIsBelow('sm');
useCoversWindowBottom(() => sheet.value && open);
</script>

<template>
    <Dialog :presentation="sheet ? 'sheet' : 'dialog'" :open="open" @update:open="emit('update:open', $event)">
        <slot />
    </Dialog>
</template>
