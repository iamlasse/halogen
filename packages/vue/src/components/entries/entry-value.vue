<script setup lang="ts">
import { isPanelUrl, isSafeUrl } from '@halogenhq/core';
import { Link } from '@inertiajs/vue3';
import { computed } from 'vue';
import Tooltip from '@/components/ui/tooltip/tooltip.vue';
import TooltipContent from '@/components/ui/tooltip/tooltip-content.vue';
import TooltipTrigger from '@/components/ui/tooltip/tooltip-trigger.vue';
import { usePanel } from '@/lib/panel-context';

// An entry's value: a link when the record gives the entry a URL, a tooltip's trigger when it describes the value, and
// the plain value otherwise. A page of the panel opens with an Inertia visit, and a link outside opens a new tab. The
// value itself — whichever entry kind draws it — is the slot.
const { url, tooltip, newTab } = defineProps<{ url?: string; tooltip?: string; newTab?: boolean }>();

const panel = usePanel();

// The value's link, whose words underline on hover.
const LINK = 'block min-w-0 link-underline [&_p]:text-primary-text';

const href = computed(() => (url && isSafeUrl(url) ? url : undefined));
const own = computed(() => !!href.value && !newTab && isPanelUrl(href.value, panel.value.path));
</script>

<template>
    <Tooltip v-if="tooltip && href">
        <TooltipTrigger>
            <template #render="{ props }">
                <Link v-if="own" v-bind="props" :href="href" :class="LINK"><slot /></Link>
                <a
                    v-else
                    v-bind="props"
                    :href="href"
                    :target="newTab ? '_blank' : undefined"
                    :rel="newTab ? 'noopener noreferrer' : undefined"
                    :class="LINK"
                >
                    <slot />
                </a>
            </template>
        </TooltipTrigger>
        <TooltipContent>{{ tooltip }}</TooltipContent>
    </Tooltip>
    <!-- A tooltip shows on hover and on focus of its trigger, which it describes: the value's link, or the trigger's
         own button, which a span could not focus. -->
    <Tooltip v-else-if="tooltip">
        <TooltipTrigger class="block min-w-0 cursor-default text-start"><slot /></TooltipTrigger>
        <TooltipContent>{{ tooltip }}</TooltipContent>
    </Tooltip>
    <Link v-else-if="href && own" :href="href" :class="LINK"><slot /></Link>
    <a
        v-else-if="href"
        :href="href"
        :target="newTab ? '_blank' : undefined"
        :rel="newTab ? 'noopener noreferrer' : undefined"
        :class="LINK"
    >
        <slot />
    </a>
    <slot v-else />
</template>
