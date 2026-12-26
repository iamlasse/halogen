<script setup lang="ts">
import { ComboboxInput } from '@ui-sdk/vue/combobox';
import { SearchIcon } from '@lucide/vue';
import { controlState } from '@/components/fields/control-state';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import { cn } from '@/lib/cn';

// The search at the top of a combobox's popup, in a field's look. The wrapper keeps the registry's content from drawing
// its input group on the popup's grey slab, which reads as a chosen value rather than a field to type in.
const {
    label,
    placeholder,
    autoFocus = true,
} = defineProps<{
    label: string;
    placeholder: string;
    autoFocus?: boolean;
}>();
</script>

<template>
    <div class="p-1 pb-0">
        <InputGroup :class="cn('h-control', controlState({}))">
            <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <ComboboxInput :autofocus="autoFocus" :aria-label="label" :placeholder="placeholder">
                <template #render="{ props }">
                    <InputGroupInput v-bind="props" />
                </template>
            </ComboboxInput>
        </InputGroup>
    </div>
</template>
