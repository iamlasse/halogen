<script setup lang="ts">
import ToggleGroup from '@/components/ui/toggle-group/toggle-group.vue';

const { value } = defineProps<{ value: string }>();

const emit = defineEmits<{ 'update:value': [value: string] }>();
</script>

<template>
    <!-- One of a set, as joined buttons: what a list shows, not a value that a form holds, whose edge is a field's. -->
    <ToggleGroup
        variant="outline"
        :spacing="0"
        :deselectable="false"
        :value="[value]"
        class="w-full"
        @update:value="
            (next) => {
                const [one] = next as string[];
                if (one !== undefined && one !== value) emit('update:value', one);
            }
        "
    >
        <slot />
    </ToggleGroup>
</template>
