<script setup lang="ts">
import { XIcon, ChevronDownIcon } from '@lucide/vue';
import type { VNode, HTMLAttributes } from 'vue';
import { computed } from 'vue';
import { ComboboxClear, ComboboxInput, ComboboxTrigger } from '@ui-sdk/vue/combobox';
import { controlState, groupControlState } from '@/components/fields/control-state';
import { isLocked, type Choice } from '@/components/fields/select';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupButton from '@/components/ui/input-group/input-group-button.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The input of a single combobox, after it its clear button and then its chevron, with `actions` before them. The
// registry's input fades a disabled control, so the group is composed here to draw the field's own states.
const {
    choice,
    placeholder,
    actions,
    class: className,
} = defineProps<{
    choice: Choice;
    placeholder?: string;
    actions?: VNode | VNode[];
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();

const showsPlaceholder = computed(() =>
    locked.value && !choice.waiting ? undefined : (placeholder ?? choice.placeholder ?? choice.messages.searchPrompt),
);
const locked = computed(() => isLocked(choice));
</script>

<template>
    <InputGroup :class="cn('h-control', controlState(choice), className)">
        <ComboboxInput
            :id="choice.id"
            :disabled="choice.disabled"
            :aria-invalid="choice.invalid"
            :aria-describedby="choice.describedBy"
            :placeholder="showsPlaceholder"
            @blur="choice.onBlur"
        >
            <template #render="{ props }">
                <InputGroupInput v-bind="props" :class="groupControlState(choice)" />
            </template>
        </ComboboxInput>
        <InputGroupAddon v-if="!locked" align="inline-end">
            <template v-if="actions">
                <component :is="actions" />
            </template>
            <ComboboxClear v-if="choice.clearable" :aria-label="t('actions.clear')">
                <template #render="{ props, children }">
                    <InputGroupButton size="icon-xs" variant="ghost" v-bind="props">
                        <component :is="children" />
                    </InputGroupButton>
                </template>
                <XIcon class="pointer-events-none" />
            </ComboboxClear>
            <ComboboxTrigger :aria-label="t('forms.fields.select.show_options')" class="data-pressed:bg-transparent">
                <template #render="{ props: triggerProps, children }">
                    <InputGroupButton size="icon-xs" variant="ghost" v-bind="triggerProps">
                        <component :is="children" />
                    </InputGroupButton>
                </template>
                <ChevronDownIcon class="pointer-events-none size-4 text-muted-foreground" />
            </ComboboxTrigger>
        </InputGroupAddon>
    </InputGroup>
</template>
