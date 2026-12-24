<script setup lang="ts">
import { isPanelUrl, isSafeUrl, type TextEntry } from '@halogenhq/core';
import { Link } from '@inertiajs/vue3';
import { computed } from 'vue';
import TextEntryView from '@/components/entries/text-entry.vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { usePanel } from '@/lib/panel-context';

// An entry's value: a link when the record gives the entry a URL, a tooltip's trigger when it describes the value, and
// the plain value otherwise. A page of the panel opens with an Inertia visit, and a link outside opens a new tab.
const { component, value, url } = defineProps<{ component: TextEntry; value: unknown; url?: string }>();

const panel = usePanel();

// The value's link, whose words underline on hover.
const LINK = 'block min-w-0 link-underline [&_p]:text-primary-text';

const href = computed(() => (url && isSafeUrl(url) ? url : undefined));
const newTab = computed(() => !!component.openUrlInNewTab);
const own = computed(() => !!href.value && !newTab.value && isPanelUrl(href.value, panel.value.path));
</script>

<template>
    <Tooltip v-if="component.tooltip">
        <TooltipTrigger>
            <template #render="{ props }">
                <Link v-if="href && own" v-bind="props" :href="href" :class="LINK">
                    <TextEntryView :component :value />
                </Link>
                <a
                    v-else-if="href"
                    v-bind="props"
                    :href="href"
                    :target="newTab ? '_blank' : undefined"
                    :rel="newTab ? 'noopener noreferrer' : undefined"
                    :class="LINK"
                >
                    <TextEntryView :component :value />
                </a>
                <span v-else v-bind="props" class="block min-w-0 cursor-default text-start">
                    <TextEntryView :component :value />
                </span>
            </template>
        </TooltipTrigger>
        <TooltipContent>{{ component.tooltip }}</TooltipContent>
    </Tooltip>
    <Link v-else-if="href && own" :href="href" :class="LINK">
        <TextEntryView :component :value />
    </Link>
    <a
        v-else-if="href"
        :href="href"
        :target="newTab ? '_blank' : undefined"
        :rel="newTab ? 'noopener noreferrer' : undefined"
        :class="LINK"
    >
        <TextEntryView :component :value />
    </a>
    <TextEntryView v-else :component :value />
</template>
