<script setup lang="ts">
import { ChevronDownIcon } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { computed, ref, useId, useSlots } from 'vue';
import { disclosureToggle } from '@/components/fields/control-state';
import SectionBody from '@/components/patterns/section-body.vue';
import { buttonVariants } from '@/components/ui/button.vue';
import Collapsible from '@/components/ui/collapsible/collapsible.vue';
import CollapsibleContent from '@/components/ui/collapsible/collapsible-content.vue';
import CollapsibleTrigger from '@/components/ui/collapsible/collapsible-trigger.vue';
import { cn } from '@/lib/cn';

// A card, a card with tighter padding, or the content alone under its title.
export type SectionVariant = 'card' | 'compact' | 'flat';

const {
    title,
    headingLevel = 2,
    description,
    variant = 'card',
    secondary = false,
    aside = false,
    collapsible = false,
    open,
    defaultOpen = true,
    class: className,
} = defineProps<{
    // Names the section, which the group that assistive technology announces by it needs.
    title?: string;
    // 3 for a section inside another, whose title sits a level down.
    headingLevel?: 2 | 3;
    description?: string;
    // Whether the header keeps a toggle, which the panel's own state drives unless `open` does.
    collapsible?: boolean;
    // The panel's state from outside, which `v-model:open` drives.
    open?: boolean;
    defaultOpen?: boolean;
    // On the inset surface, as a secondary card's.
    secondary?: boolean;
    // Sets the title beside the content once the section is wide enough for both.
    aside?: boolean;
    variant?: SectionVariant;
    class?: HTMLAttributes['class'];
}>();

const emit = defineEmits<{ 'update:open': [value: boolean] }>();

const slots = useSlots();

// A collapsed section keeps its content mounted, so that its fields still submit.
const opened = ref(defaultOpen);
const expanded = computed(() => !collapsible || (open ?? opened.value));

const headingId = useId();
const hasHeader = computed(() => !!title || !!description || !!slots.actions || collapsible);

const change = (next: boolean) => {
    opened.value = next;
    emit('update:open', next);
};

const toggle = cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'relative hit-area', disclosureToggle);
</script>

<template>
    <Collapsible
        :role="title ? 'group' : undefined"
        :aria-labelledby="title ? headingId : undefined"
        :open="expanded"
        data-halogen-section=""
        :data-halogen-state="expanded ? 'expanded' : 'collapsed'"
        :data-variant="variant === 'card' ? undefined : variant"
        :class="cn('section-card', secondary && variant !== 'flat' && 'bg-inset!', className)"
        @update:open="change"
    >
        <!-- The aside holds the header and the content beside one another, so both go in its box; without it they sit
             under one another on the card. -->
        <div v-if="aside" class="section-aside">
            <header
                v-if="hasHeader"
                data-slot="section-header"
                class="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-2 px-(--section-inset) pt-(--section-inset)"
            >
                <div class="min-w-0">
                    <component
                        :is="headingLevel === 3 ? 'h3' : 'h2'"
                        v-if="title"
                        :id="headingId"
                        class="flex items-center gap-2 text-section-title"
                    >
                        <slot name="icon" />{{ title }}
                    </component>
                    <p v-if="description" class="mt-0.5 text-sm text-muted-foreground">{{ description }}</p>
                </div>
                <div v-if="slots.actions || collapsible" class="flex shrink-0 items-center gap-2">
                    <slot name="actions" />
                    <CollapsibleTrigger v-if="collapsible" :class="toggle" :aria-labelledby="headingId">
                        <ChevronDownIcon
                            aria-hidden="true"
                            :class="cn('transition-transform', expanded && 'rotate-180')"
                        />
                    </CollapsibleTrigger>
                </div>
            </header>
            <CollapsibleContent keep-mounted class="min-w-0">
                <SectionBody><slot /></SectionBody>
                <div
                    v-if="$slots.footer"
                    class="flex flex-wrap items-center gap-2 px-(--section-inset) pb-(--section-inset)"
                >
                    <slot name="footer" />
                </div>
            </CollapsibleContent>
        </div>
        <template v-else>
            <header
                v-if="hasHeader"
                data-slot="section-header"
                class="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-2 px-(--section-inset) pt-(--section-inset)"
            >
                <div class="min-w-0">
                    <component
                        :is="headingLevel === 3 ? 'h3' : 'h2'"
                        v-if="title"
                        :id="headingId"
                        class="flex items-center gap-2 text-section-title"
                    >
                        <slot name="icon" />{{ title }}
                    </component>
                    <p v-if="description" class="mt-0.5 text-sm text-muted-foreground">{{ description }}</p>
                </div>
                <div v-if="slots.actions || collapsible" class="flex shrink-0 items-center gap-2">
                    <slot name="actions" />
                    <CollapsibleTrigger v-if="collapsible" :class="toggle" :aria-labelledby="headingId">
                        <ChevronDownIcon
                            aria-hidden="true"
                            :class="cn('transition-transform', expanded && 'rotate-180')"
                        />
                    </CollapsibleTrigger>
                </div>
            </header>
            <CollapsibleContent keep-mounted class="min-w-0">
                <SectionBody><slot /></SectionBody>
                <div
                    v-if="$slots.footer"
                    class="flex flex-wrap items-center gap-2 px-(--section-inset) pb-(--section-inset)"
                >
                    <slot name="footer" />
                </div>
            </CollapsibleContent>
        </template>
    </Collapsible>
</template>
