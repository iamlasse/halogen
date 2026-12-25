<script setup lang="ts">
import { colorClass, errorId, type ActionSize, type ToggleButtons } from '@halogenhq/core';
import { balancedColumns, choiceLayout, gridColumns } from '@halogenhq/core/grid';
import type { FormDataConvertible } from '@inertiajs/core';
import type { CSSProperties, ComponentPublicInstance, HTMLAttributes } from 'vue';
import { computed, ref, watchPostEffect } from 'vue';
import FieldHeading from '@/components/fields/field-heading.vue';
import FieldHelperText from '@/components/fields/field-helper-text.vue';
import { toKey } from '@/components/fields/select';
import Icon from '@/components/icon.vue';
import Tip from '@/components/patterns/tip.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldSet from '@/components/ui/field/field-set.vue';
import ToggleGroup from '@/components/ui/toggle-group/toggle-group.vue';
import ToggleGroupItem from '@/components/ui/toggle-group/toggle-group-item.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

const SIZES: Record<ActionSize, 'sm' | 'default' | 'lg'> = { xs: 'sm', sm: 'sm', md: 'default', lg: 'lg' };

// The density's heights, which win over the registry's beside them in the stylesheet.
const HEIGHTS: Record<ActionSize, string> = {
    xs: 'h-control-sm min-w-control-sm',
    sm: 'h-control-sm min-w-control-sm',
    md: 'h-control min-w-control',
    lg: 'h-control-lg min-w-control-lg',
};

const { component, value, change, blur, id, ariaDescribedBy, error, disabled } = defineProps<{
    component: ToggleButtons;
    value: unknown;
    change: (value: FormDataConvertible) => void;
    blur?: () => void;
    id: string;
    ariaDescribedBy?: string;
    error?: string;
    disabled: boolean;
}>();

const t = useTranslator();

const { boolean, multiple, nullable, grouped, columns, gridDirection, hiddenButtonLabels, fullWidth } = component;

const options = computed(
    () =>
        component.options ??
        (boolean
            ? [
                  { value: 'true', label: t('values.true') },
                  { value: 'false', label: t('values.false') },
              ]
            : []),
);
const colors = computed(() => component.colors ?? {});
const icons = computed(() => component.icons ?? {});
const tooltips = computed(() => component.tooltips ?? {});
const disabledOptions = computed(() => component.disabledOptions ?? []);
const chosen = computed(() => toKey(value));
const pressed = computed(() =>
    multiple ? (Array.isArray(value) ? value.map(String) : []) : chosen.value === null ? [] : [chosen.value],
);
const layout = computed(() => (columns ? choiceLayout(gridColumns(columns), gridDirection) : null));

// The group's element, which the joined layout measures — by a function ref, since a string one never fires through
// the wrapper's forwarded slots.
const groupEl = ref<HTMLElement | null>(null);
const setGroup = (el: Element | ComponentPublicInstance | null) => {
    groupEl.value =
        ((el as ComponentPublicInstance | null)?.$el as HTMLElement | undefined) ?? (el as HTMLElement | null);
};

// Wrapped buttons have different padding and borders. Retry the joined layout when the field changes width, since a
// font or a different set of labels can invalidate the previous measurement. Parted, the buttons then take balanced
// rows, measured as they wrap, so that none is left alone on the last.
const joins = computed(() => !!grouped && !layout.value);
const parts = ref<{ columns: number | null } | null>(null);
watchPostEffect((onCleanup) => {
    const element = groupEl.value;
    const field = element?.parentElement;
    if (!joins.value || !element || !field) return;
    const width = field.clientWidth;
    const measure = () => {
        if (!parts.value) {
            if (element.scrollWidth > field.clientWidth) parts.value = { columns: null };
        } else if (field.clientWidth !== width) {
            parts.value = null;
        } else if (parts.value.columns === null) {
            const widths = [...element.children].map((button) => button.getBoundingClientRect().width);
            const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
            const balanced = balancedColumns(widths, gap, field.clientWidth);
            if (balanced) parts.value = { columns: balanced };
        }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(field);
    if (!parts.value) observer.observe(element);
    onCleanup(() => observer.disconnect());
});
const parted = computed(() => (joins.value ? parts.value : null));
const joined = computed(() => !!grouped && !layout.value && !parted.value);
const spacing = computed(() => (joined.value ? 0 : 2));
const balanced = computed(() => parted.value?.columns);

const choose = (next: string[]) => {
    if (multiple) return change(next);
    const option = next.find((candidate) => candidate !== chosen.value) ?? next[0];
    if (option === undefined) return void (nullable && change(null));
    change(boolean ? option === 'true' : option);
};

const groupStyle = computed((): CSSProperties | undefined => {
    if (layout.value) return { ...layout.value.style, '--gap': spacing.value } as CSSProperties;
    if (balanced.value) {
        return {
            gridTemplateColumns: `repeat(${balanced.value}, max-content)`,
            '--gap': spacing.value,
        } as CSSProperties;
    }
    return undefined;
});
</script>

<!-- A fieldset is at least as wide as its content, so without `min-w-0` the joined row would widen the field past its
     column rather than part. -->
<template>
    <FieldSet :data-invalid="!!error" class="min-w-0">
        <FieldHeading :component :id :legend-id="`${id}-legend`" />
        <ToggleGroup
            :id
            :ref="setGroup"
            :multiple="!!multiple"
            :value="pressed as never"
            :disabled
            variant="outline"
            :size="SIZES[component.size ?? 'md']"
            :spacing="spacing"
            :aria-labelledby="`${id}-legend`"
            :aria-describedby="ariaDescribedBy"
            :class="
                cn(!joined && 'flex-wrap', balanced && 'grid', (fullWidth || layout) && 'w-full', layout?.className)
            "
            :style="groupStyle"
            @update:value="choose as never"
            @blur="blur"
        >
            <template v-for="option in options" :key="option.value">
                <Tip v-if="tooltips[option.value]" :text="tooltips[option.value]">
                    <template #trigger="{ props: tipProps }">
                        <ToggleGroupItem
                            v-bind="tipProps as HTMLAttributes"
                            :value="option.value"
                            :disabled="disabledOptions.includes(option.value) || undefined"
                            :aria-invalid="!!error"
                            :class="
                                cn(
                                    HEIGHTS[component.size ?? 'md'],
                                    colorClass(colors[option.value] ?? 'primary', 'pressed'),
                                    // The item stays focusable when disabled, so it carries data-disabled rather than :disabled.
                                    'data-disabled:opacity-50 data-pressed:selected-segment',
                                    // Animating padding and shared borders would measure a partially joined row.
                                    grouped && 'transition-colors',
                                    (fullWidth || layout) && 'flex-1',
                                    // Columns filled top to bottom flow blocks, which an inline button isn't.
                                    layout && gridDirection === 'column' && 'flex w-full',
                                )
                            "
                        >
                            <Icon
                                v-if="icons[option.value]"
                                :name="icons[option.value]"
                                aria-hidden="true"
                                :data-icon="hiddenButtonLabels ? undefined : 'inline-start'"
                            />
                            <span :class="cn(hiddenButtonLabels && 'sr-only')">{{ option.label }}</span>
                        </ToggleGroupItem>
                    </template>
                </Tip>
                <ToggleGroupItem
                    v-else
                    :value="option.value"
                    :disabled="disabledOptions.includes(option.value) || undefined"
                    :aria-invalid="!!error"
                    :class="
                        cn(
                            HEIGHTS[component.size ?? 'md'],
                            colorClass(colors[option.value] ?? 'primary', 'pressed'),
                            'data-disabled:opacity-50 data-pressed:selected-segment',
                            grouped && 'transition-colors',
                            (fullWidth || layout) && 'flex-1',
                            layout && gridDirection === 'column' && 'flex w-full',
                        )
                    "
                >
                    <Icon
                        v-if="icons[option.value]"
                        :name="icons[option.value]"
                        aria-hidden="true"
                        :data-icon="hiddenButtonLabels ? undefined : 'inline-start'"
                    />
                    <span :class="cn(hiddenButtonLabels && 'sr-only')">{{ option.label }}</span>
                </ToggleGroupItem>
            </template>
        </ToggleGroup>
        <FieldHelperText :component :id :value />
        <FieldError :id="errorId(id)">{{ error }}</FieldError>
    </FieldSet>
</template>
