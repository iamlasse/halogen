<script setup lang="ts">
import type { DateTimePicker } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import DesignedPicker from '@/components/fields/designed-date-time-picker.vue';
import NativePicker from '@/components/fields/native-date-time-picker.vue';

// The store keeps the record's own value until the user changes it, so saving another field keeps its precision.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: DateTimePicker;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();
</script>

<template>
    <NativePicker
        v-if="component.native"
        :component
        :value
        :change
        :blur
        :id
        :aria-described-by="ariaDescribedBy"
        :error
        :disabled
    />
    <DesignedPicker v-else :component :value :change :blur :id :aria-described-by="ariaDescribedBy" :error :disabled />
</template>
