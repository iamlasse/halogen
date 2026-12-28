<script setup lang="ts">
import { ref } from 'vue';
import { disclosureToggle } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import Collapsible from '@/components/ui/collapsible/collapsible.vue';
import CollapsibleContent from '@/components/ui/collapsible/collapsible-content.vue';
import CollapsibleTrigger from '@/components/ui/collapsible/collapsible-trigger.vue';
import { useTranslator } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// A panel of a columns layout, which folds when its schema says so.
const { collapsible, collapsed } = defineProps<{ collapsible: boolean; collapsed: boolean }>();

const t = useTranslator();
const open = ref(!collapsed);
const surface = 'flex flex-col gap-2 rounded-md bg-muted p-3';
</script>

<template>
    <div v-if="!collapsible" :class="surface">
        <slot />
    </div>
    <Collapsible v-else :open="open" @update:open="open = $event" class="flex flex-col items-start gap-2">
        <CollapsibleTrigger>
            <template #render="{ props }">
                <Button v-bind="props" type="button" variant="ghost" size="sm" :class="cn('-ms-2', disclosureToggle)">
                    {{ open ? t('table.panel.hide') : t('table.panel.show') }}
                </Button>
            </template>
        </CollapsibleTrigger>
        <CollapsibleContent :class="cn(surface, 'w-full')">
            <slot />
        </CollapsibleContent>
    </Collapsible>
</template>
