<script lang="ts">
import { cn } from '@/lib/cn';

// A body that scrolls cuts what its controls draw past its edges, such as their focus rings, so it reaches over the
// popup's padding and gaps.
export const SHEET_BODY = '-my-1 min-h-0 flex-1 overflow-y-auto px-4 py-1';
export const DIALOG_BODY = cn(SHEET_BODY, '-mx-4 w-auto');
</script>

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
