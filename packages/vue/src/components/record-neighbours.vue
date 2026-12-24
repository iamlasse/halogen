<script setup lang="ts">
import { formatNumber, recordCacheTag, resourceCacheTag, type Resource } from '@halogenhq/core';
import { withList } from '@halogenhq/core/record-navigation';
import { config, Link, router } from '@inertiajs/vue3';
import { ChevronLeftIcon, ChevronRightIcon } from '@lucide/vue';
import { computed, type Component } from 'vue';
import ActionButton from '@/components/patterns/action-button.vue';
import Tip from '@/components/patterns/tip.vue';
import ButtonGroup from '@/components/ui/button-group/button-group.vue';
import type { RecordNavigation } from '@/components/record-navigation';
import { useTranslator } from '@/lib/i18n';
import { useLocale, usePanel } from '@/lib/panel-context';
import { useKeyBindings } from '@/lib/use-key-bindings';

// The links of the record's navigation, whose code loads for a page that a list led to.
const { neighbours, resource, page, list } = defineProps<{
    neighbours: RecordNavigation;
    resource: Resource;
    page: 'view' | 'edit';
    list: string;
}>();

const panel = usePanel();
const t = useTranslator();
const locale = useLocale();
const formattingLocale = computed(() => locale.value.formattingLocale);
const { previous, next, position, total } = neighbours;

const addressOf = (key: string | null) => {
    if (key === null) return null;
    const record = `${panel.value.path}/${resource.slug}/${encodeURIComponent(key)}`;
    return withList(page === 'edit' ? `${record}/edit` : record, record, list);
};
const links = computed(() => ({ previous: addressOf(previous), next: addressOf(next) }));

// The list's own keys walk it: one record back and forth, as the links' order holds.
const binding = (side: 'previous' | 'next', keys: string) => ({
    id: `halogen:${side}-record`,
    label: t(`resources.navigation.${side}`),
    keys,
    isEnabled: () => links.value[side] !== null,
    run: () => links.value[side] !== null && router.visit(links.value[side]),
});
useKeyBindings([binding('previous', 'k'), binding('next', 'j')]);

const count = (value: number) => formatNumber(value, { locale: formattingLocale.value }) ?? '';

const sides = computed(
    () =>
        [
            { name: 'previous', key: previous, to: links.value.previous, icon: ChevronLeftIcon },
            { name: 'next', key: next, to: links.value.next, icon: ChevronRightIcon },
        ] as const satisfies { name: 'previous' | 'next'; key: string | null; to: string | null; icon: Component }[],
);

const cacheTagsOf = (key: string | null) =>
    key === null ? [] : [resourceCacheTag(resource.slug), recordCacheTag(resource.slug, key)];
</script>

<!-- shortcut: the shared tooltip of both links comes with the tables' slice — each link carries its own for now. -->
<template>
    <nav
        v-if="previous !== null || next !== null"
        :aria-label="t('resources.navigation.label')"
        class="flex items-center gap-2"
    >
        <span
            v-if="position !== null"
            class="text-sm whitespace-nowrap text-muted-foreground tabular-nums @max-lg:sr-only"
        >
            {{
                total === null
                    ? count(position)
                    : t('resources.navigation.position', { position: count(position), total: count(total) })
            }}
        </span>
        <ButtonGroup>
            <Tip v-for="side in sides" :key="side.name" :text="t(`resources.navigation.${side.name}`)" type="label">
                <template #trigger="{ props }">
                    <ActionButton
                        v-bind="props"
                        view="button"
                        size="sm"
                        color="gray"
                        outlined
                        :disabled="side.to === null"
                        focusable-when-disabled
                    >
                        <template v-if="side.to !== null" #render="render">
                            <Link
                                v-bind="(render.props ?? render) as object"
                                :href="side.to"
                                prefetch="click"
                                :cache-for="config.get('prefetch.cacheFor')"
                                :cache-tags="cacheTagsOf(side.key)"
                            >
                                <component :is="side.icon" aria-hidden="true" class="rtl:rotate-180" />
                            </Link>
                        </template>
                        <template v-else #default>
                            <component :is="side.icon" aria-hidden="true" class="rtl:rotate-180" />
                        </template>
                    </ActionButton>
                </template>
            </Tip>
        </ButtonGroup>
    </nav>
</template>
