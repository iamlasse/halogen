<script lang="ts">
import { cn } from '@/lib/cn';

// A body that scrolls cuts what its controls draw past its edges, such as their focus rings, so it reaches over the
// popup's padding and gaps.
export const SHEET_BODY = '-my-1 min-h-0 flex-1 overflow-y-auto px-4 py-1';
export const DIALOG_BODY = cn(SHEET_BODY, '-mx-4 w-auto');
</script>

<script setup lang="ts">
import { useIsBelow } from '@/lib/use-breakpoint';
import { computed, onMounted, ref } from 'vue';
import { useCoversWindowBottom } from '@/lib/use-covers-window-bottom';
import Dialog from '@/components/ui/dialog/dialog.vue';

const { open } = defineProps<{ open: boolean }>();

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

// A dialog centred in the window from `sm` up, and a bottom sheet below it.
const sheet = useIsBelow('sm');
// The breakpoint is read on mount, and a dialog takes its presentation as it opens. One that mounts already open
// would open a tick too soon, as a wide window's dialog, so none opens before its mount.
const mounted = ref(false);
onMounted(() => (mounted.value = true));
const shown = computed(() => open && mounted.value);
useCoversWindowBottom(() => sheet.value && shown.value);
</script>

<template>
    <Dialog :presentation="sheet ? 'sheet' : 'dialog'" :open="shown" @update:open="emit('update:open', $event)">
        <slot />
    </Dialog>
</template>
