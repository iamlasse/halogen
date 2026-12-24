<script setup lang="ts">
import { Settings2Icon } from '@lucide/vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import Button from '@/components/patterns/button.vue';
import DataTableDisplay, { type DataTableDisplayProps } from '@/components/tables/data-table-display.vue';
import Popover from '@/components/ui/popover/popover.vue';
import PopoverContent from '@/components/ui/popover/popover-content.vue';
import PopoverTrigger from '@/components/ui/popover/popover-trigger.vue';

const { sheet, class: className } = defineProps<
    DataTableDisplayProps & {
        // A phone's window shows it as a bottom sheet.
        sheet: boolean;
        class?: string;
    }
>();

const emit = defineEmits<{
    // As the query string writes it (`-name` descending), or the default sort without one.
    sort: [sort: string | undefined];
    group: [group: import('@halogenhq/core').SortLevel | null];
}>();

const t = useTranslator();
</script>

<template>
    <Popover>
        <PopoverTrigger>
            <template #render="{ props: triggerProps }">
                <Button
                    v-bind="triggerProps"
                    variant="outline"
                    :class="cn('@max-md/list:w-control @max-md/list:px-0', className)"
                >
                    <Settings2Icon aria-hidden="true" />
                    <span class="@max-md/list:sr-only">{{ t('table.display') }}</span>
                </Button>
            </template>
        </PopoverTrigger>
        <PopoverContent align="end" class="responsive-dialog w-96 max-w-(--available-width) p-4">
            <DataTableDisplay
                :table="table"
                :columns="columns"
                :sort="sort"
                :group="group"
                :column-manager="columnManager"
                :views-menu="viewsMenu"
                @sort="emit('sort', $event)"
                @group="emit('group', $event)"
            />
        </PopoverContent>
    </Popover>
</template>
