<script setup lang="ts">
import { onErrorCaptured, ref, watch } from 'vue';
import { resetFailedParts } from '@halogenhq/core/part-load-error';

// Keeps what a part throws as it draws in the part's place, where the user may try it again.
const { resetKey, passes } = defineProps<{
    resetKey?: string;
    // The errors that go on to the boundary around this one.
    passes?: (error: unknown) => boolean;
}>();

const failure = ref<{ error: unknown } | null>(null);

// The part draws again once it changes, as another page of the same component does.
let held = resetKey;
watch(
    () => resetKey,
    (next) => {
        if (next !== held) {
            held = next;
            failure.value = null;
        }
    },
);

onErrorCaptured((error) => {
    if (passes?.(error)) return true;
    failure.value = { error };
    return false;
});

const retry = () => {
    resetFailedParts();
    failure.value = null;
};
</script>

<template>
    <slot v-if="!failure" />
    <slot v-else name="fallback" :retry :error="failure.error" />
</template>
