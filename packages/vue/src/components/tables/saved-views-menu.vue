<script lang="ts">
import type { SavedView, SavedViewWrite, SavedViews } from '@halogenhq/core';

type Naming = { kind: 'save' } | { kind: 'copy'; view: SavedView } | { kind: 'rename'; view: SavedView };
</script>

<script setup lang="ts">
import { type TableLayout } from '@halogenhq/core';
import { savedViewsUrl, viewGroups, viewQuery, viewUrl, shownView } from '@halogenhq/core/table';
import { router } from '@inertiajs/vue3';
import { BookmarkIcon, ChevronDownIcon } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { useIsVisiting } from '@/lib/writes';
import { cn } from '@/lib/cn';
import ConfirmDialog from '@/components/confirm-dialog.vue';
import Button from '@/components/patterns/button.vue';
import DropdownMenu from '@/components/ui/dropdown-menu/dropdown-menu.vue';
import DropdownMenuContent from '@/components/ui/dropdown-menu/dropdown-menu-content.vue';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuItem from '@/components/ui/dropdown-menu/dropdown-menu-item.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import DropdownMenuRadioGroup from '@/components/ui/dropdown-menu/dropdown-menu-radio-group.vue';
import DropdownMenuRadioItem from '@/components/ui/dropdown-menu/dropdown-menu-radio-item.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/dropdown-menu-trigger.vue';
import SavedViewNameDialog from '@/components/tables/saved-view-name-dialog.vue';

const {
    views,
    shown,
    url,
    base,
    layout,
    class: className,
} = defineProps<{
    views: SavedViews;
    // The view that the list is in.
    shown: ReturnType<typeof shownView>;
    // The page's URL, whose query a view keeps.
    url: string;
    // The list's address, without its query.
    base: string;
    layout: TableLayout;
    class?: string;
}>();

const emit = defineEmits<{
    // Applies the view's address, which the list visits.
    apply: [url: string];
    // Lays the table out as the view keeps it, before its records come.
    layout: [layout: TableLayout];
}>();

const t = useTranslator();
const visiting = useIsVisiting();
const naming = ref<Naming>();
const deleting = ref<SavedView>();
const selected = computed(() => shown?.view);
// The layout of a view that opens comes before its records.
const isEdited = computed(() => shown?.isEdited === true && !visiting.value);
const groups = computed(() => {
    const { mine, shared } = viewGroups(views.views);
    return [
        { name: 'mine', label: t('table.views.mine'), views: mine },
        { name: 'shared', label: t('table.views.shared'), views: shared },
    ].filter((group) => group.views.length > 0);
});

const apply = (id: string) => {
    const view = views.views.find((candidate) => candidate.id === id);
    if (!view) return;
    emit('apply', viewUrl(base, view.state.query));
    if (view.state.layout) emit('layout', view.state.layout);
};

// A partial reload also keeps the server from opening the list with the user's default view.
const write = (method: 'post' | 'patch' | 'delete', url: string, data: SavedViewWrite) =>
    new Promise<Record<string, string> | undefined>((resolve) => {
        let failed: Record<string, string> | undefined;
        router.visit(url, {
            method,
            data: { ...data, layout: data.layout && { ...data.layout } },
            only: ['savedViews'],
            preserveState: true,
            preserveScroll: true,
            onError: (errors) => {
                failed = errors;
            },
            onFinish: () => resolve(failed),
        });
    });

const change = (view: SavedView, data: SavedViewWrite) => write('patch', savedViewsUrl(base, view.id), data);

const saveFromMenu = (body: SavedViewWrite) => (naming.value ? save(naming.value, body) : Promise.resolve(undefined));

const save = (form: Naming, body: SavedViewWrite) =>
    form.kind === 'rename'
        ? change(form.view, body)
        : write('post', savedViewsUrl(base), {
              ...body,
              ...(form.kind === 'copy'
                  ? { query: form.view.state.query, layout: form.view.state.layout }
                  : { query: viewQuery(url), layout }),
          });
</script>

<template>
    <DropdownMenu>
        <DropdownMenuTrigger>
            <template #render="{ props }">
                <Button
                    v-bind="props"
                    variant="outline"
                    :class="cn('min-w-0', className)"
                    :aria-label="
                        selected &&
                        [t('table.views.trigger', { name: selected.name }), isEdited && t('table.views.edited')]
                            .filter(Boolean)
                            .join(', ')
                    "
                >
                    <BookmarkIcon aria-hidden="true" :class="cn(selected && 'fill-current')" />
                    <span class="max-w-40 truncate">{{ selected?.name ?? t('table.views.label') }}</span>
                    <span v-if="isEdited" class="text-xs font-normal text-muted-foreground">
                        {{ t('table.views.edited') }}
                    </span>
                    <ChevronDownIcon aria-hidden="true" class="ms-auto text-muted-foreground" />
                </Button>
            </template>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="w-72">
            <p v-if="groups.length === 0" class="px-2 py-1.5 text-sm text-muted-foreground">
                {{ t('table.views.empty') }}
            </p>
            <DropdownMenuGroup v-for="group in groups" :key="group.name">
                <DropdownMenuLabel>{{ group.label }}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                    :name="group.name"
                    :value="(!shown?.isEdited && selected?.id) || ''"
                    @update:value="apply"
                >
                    <DropdownMenuRadioItem v-for="view in group.views" :key="view.id" :value="view.id" close-on-select>
                        <span class="min-w-0 truncate text-start">{{ view.name }}</span>
                        <span
                            v-if="view.isOwn && (view.isDefault || view.shared)"
                            class="ms-auto shrink-0 text-xs text-muted-foreground"
                        >
                            {{ view.isDefault ? t('table.views.default') : t('table.views.shared_badge') }}
                        </span>
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem :disabled="visiting" @select="naming = { kind: 'save' }">
                {{ t('table.views.save') }}
            </DropdownMenuItem>
            <template v-if="selected?.isOwn">
                <DropdownMenuItem :disabled="visiting" @select="change(selected, { query: viewQuery(url), layout })">
                    <span class="truncate">{{ t('table.views.update', { name: selected.name }) }}</span>
                </DropdownMenuItem>
                <DropdownMenuItem :disabled="visiting" @select="naming = { kind: 'rename', view: selected }">
                    {{ t('table.views.rename') }}
                </DropdownMenuItem>
                <DropdownMenuItem :disabled="visiting" @select="change(selected, { isDefault: !selected.isDefault })">
                    {{ selected.isDefault ? t('table.views.remove_default') : t('table.views.make_default') }}
                </DropdownMenuItem>
                <DropdownMenuItem
                    v-if="views.canShare || selected.shared"
                    :disabled="visiting"
                    @select="change(selected, { shared: !selected.shared })"
                >
                    {{ selected.shared ? t('table.views.unshare') : t('table.views.share') }}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" :disabled="visiting" @select="deleting = selected">
                    {{ t('table.views.delete') }}
                </DropdownMenuItem>
            </template>
            <DropdownMenuItem
                v-if="selected && !selected.isOwn"
                :disabled="visiting"
                @select="naming = { kind: 'copy', view: selected }"
            >
                {{ t('table.views.copy') }}
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
    <SavedViewNameDialog
        v-if="naming"
        :key="naming.kind === 'save' ? 'save' : `${naming.kind}-${naming.view.id}`"
        :naming="naming"
        :can-share="views.canShare"
        :save="saveFromMenu"
        @close="naming = undefined"
    />
    <ConfirmDialog
        :open="!!deleting"
        :title="t('table.views.delete_dialog.heading', { name: deleting?.name ?? '' })"
        :description="t('table.views.delete_dialog.description')"
        :submit="t('table.views.delete_dialog.confirm')"
        danger
        @close="deleting = undefined"
        @confirm="deleting && void write('delete', savedViewsUrl(base, deleting.id), {})"
    />
</template>
