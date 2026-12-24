<script setup lang="ts">
import { isPresented, type ActivityChange } from '@halogenhq/core';
import { ArrowRightIcon } from '@lucide/vue';
import { reactive, type HTMLAttributes } from 'vue';
import ActivityValue from '@/components/activity-value.vue';
import Collapsible from '@/components/ui/collapsible/collapsible.vue';
import CollapsibleContent from '@/components/ui/collapsible/collapsible-content.vue';
import CollapsibleTrigger from '@/components/ui/collapsible/collapsible-trigger.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The fields that an entry changed, each formatted as the record's View page formats the field. One that the model
// keeps secret reads "changed".
const { changes, class: className } = defineProps<{
    changes: ActivityChange[];
    class?: HTMLAttributes['class'];
}>();

const t = useTranslator();

// The toggles the rows opened, which the collapsible holds from outside.
const shown = reactive(new Set<string>());

// In characters. A longer value shows behind a toggle.
const LONG_TEXT = 120;

const isLong = (change: ActivityChange): boolean => {
    switch (change.component?.component) {
        case 'Textarea':
        case 'RichEditor':
        case 'MarkdownEditor':
        case 'CodeEditor':
        case 'KeyValue':
            return true;
        default:
            return [change.old, change.new].some((value) => typeof value === 'string' && value.length > LONG_TEXT);
    }
};
</script>

<template>
    <dl v-if="changes.length > 0" :class="cn('grid gap-2 text-sm', className)">
        <div v-for="change in changes" :key="change.field" class="min-w-0">
            <dt class="text-xs font-medium text-muted-foreground">{{ change.label }}</dt>
            <dd class="min-w-0">
                <span v-if="change.masked" class="text-muted-foreground italic">{{ t('activity.changed') }}</span>
                <Collapsible
                    v-else-if="isLong(change)"
                    :open="shown.has(change.field)"
                    @update:open="
                        (next) =>
                            shown.has(change.field) ? next || shown.delete(change.field) : shown.add(change.field)
                    "
                >
                    <CollapsibleTrigger class="text-sm text-primary-text link-underline">
                        {{ t('activity.show_change') }}
                    </CollapsibleTrigger>
                    <CollapsibleContent class="mt-1 grid gap-1">
                        <ActivityValue :change :value="change.old" old />
                        <ActivityValue :change :value="change.new" />
                    </CollapsibleContent>
                </Collapsible>
                <span v-else class="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <ActivityValue :change :value="change.old" old />
                    <ArrowRightIcon aria-hidden="true" class="size-3.5 text-muted-foreground rtl:rotate-180" />
                    <ActivityValue :change :value="change.new" />
                </span>
            </dd>
        </div>
    </dl>
</template>
