<script setup lang="ts">
import { colorClass, type ActionItem, type RecordActionState, type Resource } from '@halogenhq/core';
import { actionsOf } from '@halogenhq/core/action-run';
import { InboxIcon, SearchXIcon } from '@lucide/vue';
import { computed } from 'vue';
import ResourceHeaderActions from '@/components/actions/resource-header-actions.vue';
import CreateLink from '@/components/create-link.vue';
import { controlSurface } from '@/components/fields/control-state';
import HostComponent from '@/components/host-component.vue';
import Icon from '@/components/icon.vue';
import Button from '@/components/patterns/button.vue';
import RenderHook from '@/components/render-hook.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// What a list shows when it holds no records: the resource's own component, or its icon, a heading, what it says of
// the records, and what the table offers from there — its New button, or the actions it names.
const { resource, narrowed, createUrl, headerActions, states, onReset } = defineProps<{
    resource: Resource;
    // A search or a filter narrows the list, so records may exist but not match: it offers Reset instead.
    narrowed: boolean;
    createUrl: string | null;
    // The empty state offers those that the table names.
    headerActions: ActionItem[];
    states: Record<string, RecordActionState>;
    onReset: () => void;
}>();

const t = useTranslator();
const table = computed(() => resource.table);
const label = computed(() => resource.pluralModelLabel);
const component = computed(() => table.value.emptyStateComponent);
// The page's header holds the actions' shortcuts.
const actions = computed<ActionItem[]>(() =>
    actionsOf(headerActions)
        .filter((action) => table.value.emptyStateActions?.includes(action.name))
        .map((action) => ({ ...action, keyBindings: undefined })),
);
const own = computed(() => !narrowed && component.value);
const heading = computed(() =>
    narrowed
        ? t('table.no_results.heading', { label: label.value })
        : (table.value.emptyStateHeading ?? t('table.empty_state.heading', { label: label.value })),
);
const description = computed(() => (narrowed ? t('table.no_results.description') : table.value.emptyStateDescription));
</script>

<template>
    <template v-if="own">
        <HostComponent :name="component!.component" :props="{ props: component!.props }" />
        <RenderHook hook="tableEmptyStateEnd" />
    </template>
    <div v-else data-halogen-empty-state="" class="flex flex-col items-center gap-2 px-4 py-10 text-center">
        <div class="mb-2 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchXIcon v-if="narrowed" aria-hidden="true" class="size-6" />
            <Icon v-else-if="table.emptyStateIcon" :name="table.emptyStateIcon" aria-hidden="true" class="size-6" />
            <InboxIcon v-else aria-hidden="true" class="size-6" />
        </div>
        <p class="font-medium">{{ heading }}</p>
        <p v-if="narrowed || table.emptyStateDescription" class="max-w-sm text-sm text-muted-foreground">
            {{ description }}
        </p>
        <Button v-if="narrowed" variant="outline" :class="cn('mt-2 h-control', controlSurface)" @click="onReset">
            {{ t('table.no_results.clear') }}
        </Button>
        <div v-else-if="createUrl || actions.length > 0" class="mt-2 flex flex-wrap items-center justify-center gap-3">
            <ResourceHeaderActions v-if="actions.length > 0" :resource="resource" :actions="actions" :states="states" />
            <Button v-if="createUrl" :class="cn('h-control', colorClass('primary', 'solid'))">
                <template #render="{ props }">
                    <CreateLink v-bind="props" :href="createUrl">{{
                        t('resources.actions.new', { label: resource.modelLabel })
                    }}</CreateLink>
                </template>
            </Button>
        </div>
        <RenderHook v-if="!narrowed" hook="tableEmptyStateEnd" />
    </div>
</template>
