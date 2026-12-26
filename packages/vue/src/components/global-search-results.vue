<script lang="ts">
// The palette's filter keeps a record's command whatever the user typed.
export const RECORD_VALUE = 'record:';
</script>

<script setup lang="ts">
import type { GlobalSearchResultGroup } from '@halogenhq/core';
import { CornerDownRightIcon, ExternalLinkIcon, FileSearchIcon } from '@lucide/vue';
import { CommandGroup, CommandItem } from '@/components/ui/command';

// A group per resource, in the server's order. A screen reader names an action with the record's title.
const { groups, visit } = defineProps<{
    groups: GlobalSearchResultGroup[];
    visit: (url: string, newTab?: boolean) => void;
}>();
</script>

<template>
    <template v-for="group of groups" :key="group.resource ?? `provider:${group.provider}`">
        <CommandGroup :heading="group.label">
            <template
                v-for="result of group.results"
                :key="`${RECORD_VALUE}${group.resource ?? `provider:${group.provider}`}:${result.url}`"
            >
                <CommandItem
                    :value="`${RECORD_VALUE}${group.resource ?? `provider:${group.provider}`}:${result.url}`"
                    :label="result.title"
                    @select="visit(result.url)"
                >
                    <FileSearchIcon />
                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="truncate">{{ result.title }}</span>
                        <span v-if="result.details?.length" class="truncate text-xs text-muted-foreground">
                            {{ result.details.map((detail) => `${detail.label}: ${detail.value}`).join(' · ') }}
                        </span>
                    </span>
                </CommandItem>
                <CommandItem
                    v-for="action of result.actions"
                    :key="`${RECORD_VALUE}${group.resource ?? `provider:${group.provider}`}:${result.url}:${action.name}`"
                    :value="`${RECORD_VALUE}${group.resource ?? `provider:${group.provider}`}:${result.url}:${action.name}`"
                    :label="`${action.label}: ${result.title}`"
                    :aria-label="`${action.label}: ${result.title}`"
                    class="ps-8"
                    @select="visit(action.url, action.openUrlInNewTab)"
                >
                    <ExternalLinkIcon v-if="action.openUrlInNewTab" />
                    <CornerDownRightIcon v-else class="rtl:rotate-180" />
                    <span class="min-w-0 flex-1 truncate">{{ action.label }}</span>
                </CommandItem>
            </template>
        </CommandGroup>
    </template>
</template>
