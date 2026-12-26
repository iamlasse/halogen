<script setup lang="ts">
import { Checkbox, CheckboxIndicator } from '@ui-sdk/vue/checkbox';
import { CheckIcon, MinusIcon } from '@lucide/vue';
import { fieldSurface } from '@/components/fields/control-state';
import { useRows } from '@/components/table/data-table-cells';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { useSnapshot } from '@/lib/use-snapshot';

// The page's checkbox: every row of the page, some of them or none.
const { id } = defineProps<{
    // With it, a label of its own names the checkbox.
    id?: string;
}>();

const t = useTranslator();
const { selection, choosesOne } = useRows();
const page = useSnapshot(selection, ({ page: shown }) => shown);

// The registry's checkbox draws a partial selection as the check on no fill, which reads as a disabled checked box, so
// the page's checkbox takes UI SDK's parts in the registry's look, filled with a dash while some rows are selected.
const toggle = (next: string | boolean) => selection.togglePage(next === true);
</script>

<template>
    <span v-if="choosesOne" class="sr-only">{{ t('table.selection.select_row') }}</span>
    <Checkbox
        v-else
        :id="id"
        :aria-label="id ? undefined : t('table.selection.select_page')"
        :checked="page === 'some' ? 'indeterminate' : page === 'all'"
        :class="
            cn(
                'relative flex size-4 shrink-0 items-center justify-center rounded-sm border border-input transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
                fieldSurface,
                'data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground dark:data-checked:bg-primary dark:data-indeterminate:bg-primary',
            )
        "
        @checked-change="toggle"
    >
        <CheckboxIndicator class="grid place-content-center text-current">
            <!-- A dash while some rows are selected, and the check otherwise. -->
            <MinusIcon v-if="page === 'some'" aria-hidden="true" class="size-3.5" />
            <CheckIcon v-else aria-hidden="true" class="size-3.5" />
        </CheckboxIndicator>
    </Checkbox>
</template>
