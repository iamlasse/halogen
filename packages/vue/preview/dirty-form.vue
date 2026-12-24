<script setup lang="ts">
import { ref } from 'vue';
import PanelLink from '@/components/panel-link.vue';
import { useUnsavedChanges } from '@/lib/use-unsaved-changes';

// The stand-in for a form the user has changed, whose visit the leaving prompt asks about.
const dirty = ref(true);
useUnsavedChanges(dirty);
</script>

<template>
    <div class="flex items-center gap-3">
        <span class="text-sm text-muted-foreground">The form has unsaved changes.</span>
        <PanelLink href="/admin/posts">Leave the form</PanelLink>
    </div>
</template>
