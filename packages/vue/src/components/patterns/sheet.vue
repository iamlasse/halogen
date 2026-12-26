<script setup lang="ts">
import { SheetContent } from '@/components/ui/sheet';

// The registry's sheet content carries the translated close already; this wrapper adds the renderer's marker, so
// a walk and the sweep find the drawer (`data-halogen-sheet`).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <SheetContent data-halogen-sheet="" v-bind="$attrs">
        <slot />
    </SheetContent>
</template>
