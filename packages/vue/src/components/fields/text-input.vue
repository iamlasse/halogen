<script setup lang="ts">
import {
    errorId,
    fieldWidth,
    formatMoney,
    formatPattern,
    parseMoney,
    textValue,
    type FieldBase,
    type TextInput,
} from '@halogenhq/core';
import { currencyAffix, numberInputText, readNumber } from '@halogenhq/core/number-input';
import type { FormDataConvertible } from '@inertiajs/core';
import { stepBy, stepFromKey } from '@ui-sdk/core/number';
import { CopyIcon, EyeIcon, EyeOffIcon } from '@lucide/vue';
import { computed, ref, shallowRef, watch } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import FieldActions from '@/components/fields/form-actions.vue';
import { useHasAffixActions } from '@/components/fields/form-actions';
import { controlState, groupControlState } from '@/components/fields/control-state';
import Icon from '@/components/icon.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import Field from '@/components/ui/field/field.vue';
import Input from '@/components/ui/input.vue';
import InputGroup from '@/components/ui/input-group/input-group.vue';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import InputGroupButton from '@/components/ui/input-group/input-group-button.vue';
import InputGroupInput from '@/components/ui/input-group/input-group-input.vue';
import InputGroupText from '@/components/ui/input-group/input-group-text.vue';
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from '@ui-sdk/vue/password-input';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/cn';
import { useFormattingLocale } from '@/lib/format';
import { useTranslator } from '@/lib/i18n';

const textOf = (written: unknown) => (written == null ? '' : String(written));

// A text prefix or suffix sits on a muted add-on of its own, apart from what the user types, with a divider in the
// frame's colour.
const MUTED_PREFIX = 'self-stretch rounded-s-inherit border-e border-input bg-inset pe-2.5';
const MUTED_SUFFIX = 'self-stretch rounded-e-inherit border-s border-input bg-inset ps-2.5';

// The control of an input group, whose group draws the frame (the ui wrapper's own classes).
const GROUP_INPUT =
    'flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent';

// A number input reads what is typed in the page's formatting locale, as "1,5" in Vietnamese, and writes a JSON
// number, or the text as typed when the locale can't read it, which the server refuses as a field error. A money mask
// groups with its own separators whatever the locale. A password always starts empty, since the record never sends it.
const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: TextInput;
    // What the field holds, as the store's snapshot gave it. A value the input didn't write, such as a reset one,
    // replaces what the user typed.
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const t = useTranslator();
const locale = useFormattingLocale();

const { name, required, placeholder, maxLength, minLength, pattern, inputMode } = component;
const { prefix, suffix, prefixIcon, suffixIcon, minValue, maxValue, step, readOnly } = component;
const { prefixActions, suffixActions, mask, datalist, copyable, currency } = component;

const money = mask && 'money' in mask ? mask.money : undefined;
const shape = mask && 'pattern' in mask ? mask.pattern : undefined;
const isNumber = component.type === 'number' || !!currency;
// A number in the page's locale is a spinbutton on a text input, as WAI-ARIA's pattern has it; a money mask's fixed
// separators keep a plain text box.
const spins = isNumber && !money;
const isPassword = component.type === 'password';
const revealable = isPassword && !!component.revealable;

const read = (text: string) => (money ? parseMoney(text, money) : readNumber(text, locale.value, currency));
const show = (written: unknown) =>
    money ? formatMoney(written, money) : numberInputText(written, locale.value, currency);

// As the user typed it, until a value that the input didn't write, such as a reset one, replaces it, which shows as
// `show` writes it.
const numberText = ref(show(value));
const shown = shallowRef(value);
watch(
    () => value,
    (next) => {
        if (shown.value !== next) {
            shown.value = next;
            numberText.value = show(next);
        }
    },
);
const writeNumber = (next: string, written: FormDataConvertible) => {
    numberText.value = next;
    shown.value = written;
};

const symbol = currency ? currencyAffix(locale.value, currency) : undefined;
const prefixText = symbol?.side === 'start' ? symbol.symbol : prefix;
const suffixText = symbol?.side === 'end' ? symbol.symbol : suffix;

const hasActions = useHasAffixActions(prefixActions, suffixActions);
const listId = datalist?.length ? `${id}-suggestions` : undefined;
const box = cn('h-control', controlState({ readOnly, disabled }), fieldWidth(component));

const shownText = () =>
    isNumber ? numberText.value : isPassword ? (typeof value === 'string' ? value : '') : textOf(value);

const controlAttrs = computed(() => ({
    id,
    name,
    type: isNumber ? 'text' : (component.type ?? 'text'),
    required,
    disabled,
    readOnly: readOnly ?? undefined,
    placeholder: placeholder ?? undefined,
    maxLength: maxLength ?? undefined,
    minLength: minLength ?? undefined,
    pattern: pattern ?? undefined,
    inputMode: money
        ? money.precision > 0
            ? 'decimal'
            : 'numeric'
        : (inputMode ?? (isNumber ? 'decimal' : undefined)),
    list: listId,
    role: spins ? 'spinbutton' : undefined,
    'aria-valuenow': spins && typeof value === 'number' ? value : undefined,
    'aria-valuemin': spins ? (minValue ?? undefined) : undefined,
    'aria-valuemax': spins ? (maxValue ?? undefined) : undefined,
    autoCapitalize: component.autocapitalize ?? undefined,
    autoComplete: component.autocomplete ?? (isPassword ? 'new-password' : undefined),
    'aria-invalid': !!error,
    'aria-describedby': ariaDescribedBy,
}));

const onType = (text: string) => {
    if (!isNumber) return change(textValue(component, shape ? formatPattern(text, shape) : text));
    const next = read(text);
    writeNumber(text, next);
    change(next);
};

const onKeyDown = (event: KeyboardEvent) => {
    // Up and Down step the number, while Left, Right, Home and End stay the caret's.
    const move = spins && !readOnly ? stepFromKey(event, { arrows: 'vertical' }) : null;
    if (!move?.direction) return;
    event.preventDefault();
    const range = { min: minValue ?? -Infinity, max: maxValue ?? Infinity, step: step ?? 1 };
    const next = stepBy(typeof value === 'number' ? value : (minValue ?? 0), move, range);
    writeNumber(show(next), next);
    change(next);
};

const onEditBlur = () => {
    if (money || currency) writeNumber(show(value), value as FormDataConvertible);
    blur?.();
};

const copy = copyable && !isPassword;
const copyTextOf = () => copyText(textOf(value), t);
const copyLabel = computed(() => t('table.copy', { label: component.label }));

const showsGroup = computed(
    () => !!(prefixText || suffixText || prefixIcon || suffixIcon || revealable || copy || hasActions.value),
);

// A revealable password is Password Input's: it holds the value and the field's state, and sets the input's type.
const passwordAttrs = computed(() => {
    const { type: _type, name: _name, required: _required, ...rest } = controlAttrs.value;
    return rest;
});
</script>

<template>
    <Field :data-invalid="!!error">
        <FieldHeading :component :id />
        <template v-if="showsGroup">
            <PasswordInput
                v-if="revealable"
                :value="typeof value === 'string' ? value : ''"
                :name
                :required
                :disabled
                :read-only="readOnly ?? undefined"
                :auto-complete="controlAttrs.autoComplete"
                @update:value="(next: string) => change(textValue(component, next))"
            >
                <!-- A disabled group is inactive as a whole, its prefix and suffix included. -->
                <template #render="{ props }">
                    <!-- The primitive's props land on the group, whose own slot name wins them, as a render prop's
                         element would. -->
                    <InputGroup
                        v-bind="props"
                        data-slot="input-group"
                        :aria-disabled="disabled || undefined"
                        :class="box"
                    >
                        <PasswordInputControl>
                            <template #render="{ props: control }">
                                <!-- The field's own attributes win over the primitive's, so the input keeps the id its
                                     label names and a saved focus finds. -->
                                <input
                                    v-bind="{ ...control, ...passwordAttrs }"
                                    :class="cn(GROUP_INPUT, groupControlState({ disabled }))"
                                    data-slot="input-group-control"
                                />
                            </template>
                        </PasswordInputControl>
                        <template v-if="prefixText || prefixIcon">
                            <InputGroupAddon align="inline-start" :class="cn(prefixText && MUTED_PREFIX)">
                                <InputGroupText v-if="prefixText">{{ prefixText }}</InputGroupText>
                                <Icon v-if="prefixIcon" :name="prefixIcon" aria-hidden="true" />
                            </InputGroupAddon>
                        </template>
                        <FieldActions :actions="prefixActions" place="affix" align="inline-start" />
                        <template v-if="suffixText || suffixIcon || copy || revealable">
                            <InputGroupAddon align="inline-end" :class="cn(suffixText && MUTED_SUFFIX)">
                                <Icon v-if="suffixIcon" :name="suffixIcon" aria-hidden="true" />
                                <InputGroupText v-if="suffixText">{{ suffixText }}</InputGroupText>
                                <InputGroupButton
                                    v-if="copy"
                                    size="icon-xs"
                                    :aria-label="copyLabel"
                                    :disabled="value == null || value === ''"
                                    @click="copyTextOf"
                                >
                                    <CopyIcon />
                                </InputGroupButton>
                                <PasswordInputToggle :aria-label="t('forms.fields.password.show')">
                                    <template #render="{ props: toggleProps, children }">
                                        <InputGroupButton size="icon-xs" v-bind="toggleProps">
                                            <component :is="children" />
                                        </InputGroupButton>
                                    </template>
                                    <template #default="{ state }">
                                        <EyeOffIcon v-if="state?.visible" />
                                        <EyeIcon v-else />
                                    </template>
                                </PasswordInputToggle>
                            </InputGroupAddon>
                        </template>
                        <FieldActions :actions="suffixActions" place="affix" align="inline-end" />
                    </InputGroup>
                </template>
            </PasswordInput>
            <InputGroup v-else :aria-disabled="disabled || undefined" :class="box">
                <template v-if="prefixText || prefixIcon">
                    <InputGroupAddon align="inline-start" :class="cn(prefixText && MUTED_PREFIX)">
                        <InputGroupText v-if="prefixText">{{ prefixText }}</InputGroupText>
                        <Icon v-if="prefixIcon" :name="prefixIcon" aria-hidden="true" />
                    </InputGroupAddon>
                </template>
                <FieldActions :actions="prefixActions" place="affix" align="inline-start" />
                <InputGroupInput
                    v-bind="controlAttrs"
                    :model-value="shownText()"
                    :class="groupControlState({ disabled })"
                    @update:model-value="onType"
                    @keydown="onKeyDown"
                    @blur="onEditBlur"
                />
                <template v-if="suffixText || suffixIcon || copy">
                    <InputGroupAddon align="inline-end" :class="cn(suffixText && MUTED_SUFFIX)">
                        <Icon v-if="suffixIcon" :name="suffixIcon" aria-hidden="true" />
                        <InputGroupText v-if="suffixText">{{ suffixText }}</InputGroupText>
                        <InputGroupButton
                            v-if="copy"
                            size="icon-xs"
                            :aria-label="copyLabel"
                            :disabled="value == null || value === ''"
                            @click="copyTextOf"
                        >
                            <CopyIcon />
                        </InputGroupButton>
                    </InputGroupAddon>
                </template>
                <FieldActions :actions="suffixActions" place="affix" align="inline-end" />
            </InputGroup>
        </template>
        <Input
            v-else
            v-bind="controlAttrs"
            :model-value="shownText()"
            :class="box"
            @update:model-value="onType"
            @keydown="onKeyDown"
            @blur="onEditBlur"
        />
        <datalist v-if="listId" :id="listId">
            <option v-for="suggestion in datalist" :key="suggestion" :value="suggestion" />
        </datalist>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </Field>
</template>
