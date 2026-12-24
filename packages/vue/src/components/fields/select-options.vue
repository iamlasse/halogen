<script setup lang="ts">
import { type Choice } from '@/components/fields/select';
import SelectGroup from '@/components/ui/select/select-group.vue';
import SelectItem from '@/components/ui/select/select-item.vue';
import SelectLabel from '@/components/ui/select/select-label.vue';
import SelectOptionContent from '@/components/fields/select-option-content.vue';

// The native select's list: its options, or the groups with their items, with the disabled ones unchosen.
const { choice, isDisabled } = defineProps<{
    choice: Choice;
    isDisabled: (key: string) => boolean;
}>();
</script>

<template>
    <template v-if="choice.groups === null">
        <SelectItem
            v-for="option in choice.options"
            :key="option.value"
            :value="option.value"
            :disabled="isDisabled(option.value)"
        >
            <SelectOptionContent :option :wrap="choice.wrap" />
        </SelectItem>
    </template>
    <template v-else>
        <template v-for="group in choice.groups" :key="group.label">
            <template v-if="group.label === ''">
                <SelectItem
                    v-for="option in group.items"
                    :key="option.value"
                    :value="option.value"
                    :disabled="isDisabled(option.value)"
                >
                    <SelectOptionContent :option :wrap="choice.wrap" />
                </SelectItem>
            </template>
            <SelectGroup v-else>
                <SelectLabel>{{ group.label }}</SelectLabel>
                <SelectItem
                    v-for="option in group.items"
                    :key="option.value"
                    :value="option.value"
                    :disabled="isDisabled(option.value)"
                >
                    <SelectOptionContent :option :wrap="choice.wrap" />
                </SelectItem>
            </SelectGroup>
        </template>
    </template>
</template>
