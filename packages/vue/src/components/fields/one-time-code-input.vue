<script setup lang="ts">
import { errorId, textValue, type OneTimeCodeInput } from '@halogenhq/core';
import type { FormDataConvertible } from '@inertiajs/core';
import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/vue/otp-input';
import { computed, onMounted, ref, watch } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { controlState } from '@/components/fields/control-state';
import Field from '@/components/ui/field/field.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import { cn } from '@/lib/cn';

// On UI SDK's OTP input: one native input under the slots, which takes a typed, pasted or autofilled code whole. With
// `submitOnCompletion` the form submits after the store holds the whole code. The slots take the look of shadcn's
// `input-otp`, whose registry file isn't in `components/ui`, because adding it to the set that `ui:check` compares
// flips the CLI's `"use client"` on the files after it.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: OneTimeCodeInput;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const { name, required, readOnly, length, submitOnCompletion, autofocus } = component;
const code = computed(() => (value == null ? '' : String(value)));
const completed = ref(false);

watch(code, (next) => {
    if (!completed.value || next.length !== length) return;
    completed.value = false;
    (document.getElementById(id) as HTMLInputElement | null)?.form?.requestSubmit();
});

// The primitive takes no focus prop of its own, so a field that asks for the focus takes it once it is in the page.
onMounted(() => {
    if (autofocus) document.getElementById(id)?.focus();
});
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <OTPInput
            :id
            :name
            :required
            :disabled
            :read-only="readOnly ?? undefined"
            :max-length="length"
            pattern="digits"
            auto-complete="one-time-code"
            :value="code"
            :aria-invalid="!!error"
            :aria-describedby="ariaDescribedBy"
            class="flex w-fit items-center gap-2 data-disabled:cursor-not-allowed"
            @value-commit="completed = !!submitOnCompletion"
            @blur="blur"
            @update:value="(next: string) => change(textValue(component, next))"
        >
            <OTPInputGroup
                class="flex items-center rounded-lg has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40"
            >
                <OTPInputSlot
                    v-for="index in length"
                    :key="index"
                    :index="index - 1"
                    :aria-invalid="!!error || undefined"
                    :class="
                        cn(
                            'relative flex size-control items-center justify-center border-y border-e border-input text-sm transition-all pointer-coarse:text-base outline-none first:rounded-s-lg first:border-s last:rounded-e-lg aria-invalid:border-destructive data-active:z-raised data-active:border-ring data-active:ring-3 data-active:ring-ring/50 data-active:aria-invalid:border-destructive data-active:aria-invalid:ring-destructive/20 dark:data-active:aria-invalid:ring-destructive/40',
                            controlState({ readOnly, disabled }),
                        )
                    "
                >
                    <template #default="{ state: slot }">
                        {{ slot.char }}
                        <span
                            v-if="slot.hasFakeCaret"
                            class="pointer-events-none absolute inset-0 flex items-center justify-center"
                        >
                            <span class="h-4 w-px animate-caret-blink bg-foreground" />
                        </span>
                    </template>
                </OTPInputSlot>
            </OTPInputGroup>
        </OTPInput>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
