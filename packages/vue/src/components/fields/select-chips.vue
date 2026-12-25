<script setup lang="ts">
import { ComboboxValue } from '@ui-sdk/vue/combobox';
import type { ComponentPublicInstance, VNode, HTMLAttributes } from 'vue';
import { computed } from 'vue';
import { chipsBox, controlState } from '@/components/fields/control-state';
import { isLocked, type Choice } from '@/components/fields/select';
import ChipRemove from '@/components/patterns/chip-remove.vue';
import ComboboxChip from '@/components/ui/combobox/combobox-chip.vue';
import ComboboxChips from '@/components/ui/combobox/combobox-chips.vue';
import ComboboxChipsInput from '@/components/ui/combobox/combobox-chips-input.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The chips of a searchable multiple select, around the input, with `actions` after it.
const {
    choice,
    setAnchor,
    label,
    placeholder,
    actions,
    class: className,
} = defineProps<{
    choice: Choice;
    // The chips box, which the list's content sits beside. The callbacks run as the box comes and goes.
    setAnchor: (el: HTMLElement | ComponentPublicInstance | null) => void;
    label: (key: string) => string;
    placeholder?: string;
    actions?: VNode | VNode[];
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();

const locked = computed(() => isLocked(choice));
const showsPlaceholder = computed(() =>
    locked.value && !choice.waiting ? undefined : (placeholder ?? choice.placeholder),
);
</script>

<template>
    <ComboboxChips
        :ref="(el) => setAnchor(el as HTMLElement | ComponentPublicInstance | null)"
        :class="cn(chipsBox, controlState(choice), className)"
    >
        <ComboboxValue>
            <template #default="{ value: chosen }">
                <ComboboxChip
                    v-for="key in chosen as string[]"
                    :key
                    :value="key"
                    :show-remove="false"
                    class="bg-secondary"
                >
                    {{ label(key) }}
                    <ChipRemove v-if="!locked" :label="t('forms.fields.select.remove', { label: label(key) })" />
                </ComboboxChip>
            </template>
        </ComboboxValue>
        <ComboboxChipsInput
            :id="choice.id"
            :disabled="choice.disabled"
            :aria-invalid="choice.invalid"
            :aria-describedby="choice.describedBy"
            :placeholder="showsPlaceholder"
            class="bg-transparent placeholder:text-muted-foreground max-md:text-base"
            @blur="choice.onBlur"
        />
        <template v-if="!locked && actions">
            <component :is="actions" />
        </template>
    </ComboboxChips>
</template>
