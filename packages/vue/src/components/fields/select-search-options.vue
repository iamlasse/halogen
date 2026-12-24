<script setup lang="ts">
import { ComboboxStatus } from '@ui-sdk/vue/combobox';
import type { ComponentPublicInstance, VNode, Ref } from 'vue';
import { computed } from 'vue';
import { type Choice, type SelectOption } from '@/components/fields/select';
import ComboboxContent from '@/components/ui/combobox/combobox-content.vue';
import ComboboxEmpty from '@/components/ui/combobox/combobox-empty.vue';
import ComboboxGroup from '@/components/ui/combobox/combobox-group.vue';
import ComboboxItem from '@/components/ui/combobox/combobox-item.vue';
import ComboboxLabel from '@/components/ui/combobox/combobox-label.vue';
import ComboboxList from '@/components/ui/combobox/combobox-list.vue';
import SelectOptionContent from '@/components/fields/select-option-content.vue';
import { useTranslator } from '@/lib/i18n';

// A combobox's list, which the combobox filters as the user types or a relationship's search has filtered, says why it
// shows no option, and under it how many of the server's records show, as the next page loads on scrolling. `create`
// ends the list, as the option that creates a record from what the user typed.
const {
    choice,
    options,
    isDisabled,
    anchor,
    failed = false,
    searched,
    total,
    create,
} = defineProps<{
    choice: Choice;
    options: SelectOption[];
    isDisabled: (key: string) => boolean;
    anchor?: HTMLElement | ComponentPublicInstance | null;
    failed?: boolean;
    // Without it, a list that hides every option was searched.
    searched?: boolean;
    // How many records the server's search finds, when it sends them a page at a time.
    total?: number;
    create?: VNode | VNode[];
}>();

const t = useTranslator();

// Without it, a list that hides every option was searched.
const isSearch = computed(() => searched ?? options.length > 0);

const empty = computed(() => {
    const { messages } = choice;
    if (failed) return messages.failed;
    return isSearch.value ? messages.noSearchResults : messages.noOptions;
});
const loading = computed(() => (isSearch.value ? choice.messages.searching : choice.messages.loading));
</script>

<template>
    <ComboboxContent :anchor :side="choice.side">
        <ComboboxEmpty>
            <template #default="{ state }">{{ state?.loading ? loading : empty }}</template>
        </ComboboxEmpty>
        <ComboboxList>
            <template v-if="choice.groups === null">
                <ComboboxItem
                    v-for="option in options"
                    :key="option.value"
                    :value="option.value"
                    :label="option.label"
                    :disabled="isDisabled(option.value)"
                >
                    <SelectOptionContent :option :wrap="choice.wrap" />
                </ComboboxItem>
            </template>
            <template v-else>
                <template v-for="group in choice.groups" :key="group.label">
                    <template v-if="group.label === ''">
                        <ComboboxItem
                            v-for="option in group.items"
                            :key="option.value"
                            :value="option.value"
                            :label="option.label"
                            :disabled="isDisabled(option.value)"
                        >
                            <SelectOptionContent :option :wrap="choice.wrap" />
                        </ComboboxItem>
                    </template>
                    <ComboboxGroup v-else>
                        <ComboboxLabel>{{ group.label }}</ComboboxLabel>
                        <ComboboxItem
                            v-for="option in group.items"
                            :key="option.value"
                            :value="option.value"
                            :label="option.label"
                            :disabled="isDisabled(option.value)"
                        >
                            <SelectOptionContent :option :wrap="choice.wrap" />
                        </ComboboxItem>
                    </ComboboxGroup>
                </template>
            </template>
            <component :is="create" v-if="create" />
        </ComboboxList>
        <ComboboxStatus
            v-if="total !== undefined && total > options.length"
            class="border-t border-border px-2 py-1.5 text-xs text-muted-foreground"
        >
            <template #default="{ state }">
                <span v-if="!state.loading">
                    {{ t('forms.fields.select.showing', { count: state.count, total }) }}
                </span>
            </template>
        </ComboboxStatus>
    </ComboboxContent>
</template>
