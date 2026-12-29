<script setup lang="ts">
import { defersFilters, isCollapsible } from '@halogenhq/core/filters';
import { FilterIcon } from '@lucide/vue';
import { ref } from 'vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import { controlSurface, outlineDisclosureToggle } from '@/components/fields/control-state';
import TableFilters, { type FiltersProps } from '@/components/filters/table-filters.vue';
import Button from '@/components/patterns/button.vue';
import Collapsible from '@/components/ui/collapsible/collapsible.vue';
import CollapsibleContent from '@/components/ui/collapsible/collapsible-content.vue';
import CollapsibleTrigger from '@/components/ui/collapsible/collapsible-trigger.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// A list's filters beside it, above or below its content, or in a sidebar, drawn in place of the popup: the form
// applies as it changes. A collapsible layout folds it behind the filter button's own look, with the form's fields
// mounted while folded, so that they still submit. The form carries no reset of its own — react's FiltersPanel
// declares none either.
const props = defineProps<FiltersProps>();

const emit = defineEmits<{ apply: [values: Record<string, import('@halogenhq/core').FilterValue>] }>();

const t = useTranslator();
const open = ref(true);
</script>

<template>
    <div v-if="!isCollapsible(layout)" role="group" :aria-label="t('table.filters.label')">
        <TableFilters
            :table="table"
            :layout="layout"
            :values="values"
            :labels="labels"
            :options-url="optionsUrl"
            :deferred="defersFilters(table, layout)"
            @apply="(values) => emit('apply', values)"
        />
    </div>
    <Collapsible v-else :open="open" @update:open="open = $event" class="flex flex-col gap-3">
        <CollapsibleTrigger>
            <template #render="{ props: triggerProps }">
                <Button
                    v-bind="triggerProps"
                    variant="outline"
                    :class="cn('h-control self-start', controlSurface, outlineDisclosureToggle)"
                >
                    <AliasedIcon alias="tablesFiltersTriggerButton" :fallback="FilterIcon" />
                    {{ open ? t('table.filters.hide') : t('table.filters.show') }}
                </Button>
            </template>
        </CollapsibleTrigger>
        <CollapsibleContent keep-mounted class="w-full">
            <div role="group" :aria-label="t('table.filters.label')">
                <TableFilters
                    :table="table"
                    :layout="layout"
                    :values="values"
                    :labels="labels"
                    :options-url="optionsUrl"
                    :deferred="defersFilters(table, layout)"
                    @apply="(values) => emit('apply', values)"
                />
            </div>
        </CollapsibleContent>
    </Collapsible>
</template>
