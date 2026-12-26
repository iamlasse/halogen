<script setup lang="ts">
import { colorClass, isSafeUrl, isPanelUrl, pathOf, type Action, type RecordActionState } from '@halogenhq/core';
import { Link } from '@inertiajs/vue3';
import { LoaderCircleIcon } from '@lucide/vue';
import { computed, mergeProps, type VNode } from 'vue';
import { startsAction } from '@/components/actions/action-chunks';
import ActionIcon from '@/components/actions/action-icon.vue';
import { actionLabel, builtinName } from '@/components/actions/builtin-actions';
import ActionCountBadge from '@/components/actions/action-count-badge.vue';
import DropdownMenuItem from '@/components/ui/dropdown-menu/dropdown-menu-item.vue';
import { cn } from '@/lib/cn';
import { useActionBadge } from '@/lib/use-action-badge';
import { usePanel } from '@/lib/panel-context';
import { useTranslator } from '@/lib/i18n';

// An action as a menu's item. The menu closes on run, so the focus returns to its trigger by itself.
const {
    action: schema,
    state,
    running,
    bulk = false,
} = defineProps<{
    action: Action;
    state: RecordActionState;
    running?: boolean;
    bulk?: boolean;
}>();

const emit = defineEmits<{ run: [] }>();

const panel = usePanel();
const t = useTranslator();

// The record's state names the action its own way.
const action = computed((): Action => ({
    ...schema,
    label: state.label ?? schema.label,
    icon: state.icon ?? schema.icon,
    color: state.color ?? schema.color,
    badge: state.badge ?? schema.badge,
}));

const label = computed(() => actionLabel(action.value, t, bulk));
const variant = computed(() => (action.value.color === 'danger' ? 'destructive' : 'default'));
const className = computed(() =>
    action.value.color && action.value.color !== 'danger' ? colorClass(action.value.color, 'text') : undefined,
);

// A menu item that leads to a page is a link. An action that opens a modal, or that the user may not run, is an item.
const link = computed(() => {
    const url = state.url;
    if (!url || state.disabled || action.value.inModal || !isSafeUrl(url)) return undefined;
    // A link in a new tab gets no access to the panel's window.
    if (action.value.openUrlInNewTab) return { is: 'a', href: url, target: '_blank', rel: 'noopener noreferrer' };
    // A built-in action's page is the panel's, at the path of the URL that the application's own URL builds.
    if (builtinName(action.value)) return { is: Link, href: pathOf(url) };
    return { is: isPanelUrl(url, panel.value.path) ? Link : 'a', href: url };
});

// A badge that loads after the page has the room of two digits from the start.
const loaded = useActionBadge(action);
</script>

<template>
    <DropdownMenuItem
        v-if="link"
        :variant="variant"
        :class="cn(className, link.is === 'a' && 'cursor-pointer')"
        v-bind="startsAction(schema)"
    >
        <template #render="{ props, children }: { props: Record<string, unknown>; children: VNode[] }">
            <component
                :is="link.is"
                v-bind="mergeProps(props, { href: link.href, target: link.target, rel: link.rel })"
            >
                <component :is="children" />
            </component>
        </template>
        <LoaderCircleIcon v-if="running" class="animate-spin" />
        <ActionIcon v-else :action="action" />
        <span class="flex flex-col">
            {{ label }}
            <span v-if="state.disabled && state.tooltip" class="text-xs text-muted-foreground">
                {{ state.tooltip }}
            </span>
        </span>
        <span
            v-if="action.countBadge && loaded"
            :class="cn('status-badge ms-auto', colorClass(loaded.color ?? 'primary', 'subtle'))"
        >
            {{ loaded.label }}
        </span>
        <span
            v-else-if="!action.countBadge && action.badge"
            :class="cn('status-badge ms-auto', colorClass(action.badge.color ?? 'primary', 'subtle'))"
        >
            {{ action.badge.label }}
        </span>
    </DropdownMenuItem>
    <DropdownMenuItem
        v-else
        :variant="variant"
        :class="className"
        :disabled="state.disabled === true || running"
        v-bind="startsAction(schema)"
        @select="emit('run')"
    >
        <LoaderCircleIcon v-if="running" class="animate-spin" />
        <ActionIcon v-else :action="action" />
        <span class="flex flex-col">
            {{ label }}
            <span v-if="state.disabled && state.tooltip" class="text-xs text-muted-foreground">
                {{ state.tooltip }}
            </span>
        </span>
        <span
            v-if="action.countBadge && loaded"
            :class="cn('status-badge ms-auto', colorClass(loaded.color ?? 'primary', 'subtle'))"
        >
            {{ loaded.label }}
        </span>
        <span
            v-else-if="!action.countBadge && action.badge"
            :class="cn('status-badge ms-auto', colorClass(action.badge.color ?? 'primary', 'subtle'))"
        >
            {{ action.badge.label }}
        </span>
    </DropdownMenuItem>
</template>
