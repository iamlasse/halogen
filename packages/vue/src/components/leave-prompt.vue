<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { onMounted } from 'vue';
import DiscardDialog from '@/components/actions/discard-dialog.vue';
import LocaleScope from '@/components/patterns/locale-scope.vue';
import { keepEditing, leave, leavingSource } from '@/lib/leaving';
import { useSnapshot } from '@/lib/use-snapshot';

// Asks before a visit leaves a changed form (`useUnsavedChanges`). It sits beside the page, whose layout may be a
// host's own.
const leaving = useSnapshot(leavingSource, (state) => state);

onMounted(() => router.on('navigate', keepEditing));
</script>

<template>
    <LocaleScope v-if="leaving" :locale="leaving.locale">
        <DiscardDialog :open="leaving.open" @keep="keepEditing" @discard="leave" />
    </LocaleScope>
</template>
