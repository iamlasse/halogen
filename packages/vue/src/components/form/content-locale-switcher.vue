<script setup lang="ts">
import { CircleAlertIcon } from '@lucide/vue';
import ToggleGroup from '@/components/ui/toggle-group/toggle-group.vue';
import ToggleGroupItem from '@/components/ui/toggle-group/toggle-group-item.vue';
import { useTranslator } from '@/lib/i18n';

// The marks a locale can carry, one word each, so that a list of the same marks is the same.
type Mark = 'errors' | 'missing' | 'none';

// The content locale that a list's or an infolist's translatable values show, which the server reads them in.
const {
    locales,
    value,
    marks = [],
} = defineProps<{
    locales: readonly { code: string; label: string }[];
    value: string;
    onChange: (locale: string) => void;
    marks?: readonly Mark[];
}>();

const t = useTranslator();
</script>

<template>
    <div data-halogen-locale-switcher="" class="flex items-center gap-2">
        <span class="text-sm text-muted-foreground">{{ t('forms.locales.label') }}</span>
        <ToggleGroup
            variant="outline"
            size="sm"
            :spacing="0"
            :deselectable="false"
            :value="[value]"
            :aria-label="t('forms.locales.label')"
            @value-change="
                (values: string[]) => {
                    const next = values[0];
                    if (next !== undefined && next !== value) onChange(next);
                }
            "
        >
            <ToggleGroupItem
                v-for="({ code, label }, index) in locales"
                :key="code"
                :value="code"
                :aria-label="
                    marks[index] === 'errors'
                        ? t('forms.locales.has_errors', { locale: label })
                        : marks[index] === 'missing'
                          ? t('forms.locales.missing', { locale: label })
                          : label
                "
                :title="
                    marks[index] === 'errors'
                        ? t('forms.locales.has_errors', { locale: label })
                        : marks[index] === 'missing'
                          ? t('forms.locales.missing', { locale: label })
                          : label
                "
            >
                {{ label }}
                <CircleAlertIcon v-if="marks[index] === 'errors'" aria-hidden="true" class="text-destructive" />
                <span
                    v-if="marks[index] === 'missing'"
                    aria-hidden="true"
                    class="size-1.5 rounded-full bg-muted-foreground"
                />
            </ToggleGroupItem>
        </ToggleGroup>
    </div>
</template>
