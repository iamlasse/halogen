<script setup lang="ts">
import { type SavedView, type SavedViewWrite, type SavedViews, type TableLayout } from '@halogenhq/core';
import { activeView, savedViewsUrl, viewGroups, viewQuery, viewUrl } from '@halogenhq/core/table';
import { computed, ref } from 'vue';
import { controlSurface } from '@/components/fields/control-state';
import Button from '@/components/patterns/button.vue';
import AlertDialog from '@/components/ui/alert-dialog/alert-dialog.vue';
import AlertDialogAction from '@/components/ui/alert-dialog/alert-dialog-action.vue';
import AlertDialogCancel from '@/components/ui/alert-dialog/alert-dialog-cancel.vue';
import AlertDialogContent from '@/components/ui/alert-dialog/alert-dialog-content.vue';
import AlertDialogDescription from '@/components/ui/alert-dialog/alert-dialog-description.vue';
import AlertDialogFooter from '@/components/ui/alert-dialog/alert-dialog-footer.vue';
import AlertDialogHeader from '@/components/ui/alert-dialog/alert-dialog-header.vue';
import AlertDialogTitle from '@/components/ui/alert-dialog/alert-dialog-title.vue';
import DropdownMenu from '@/components/ui/dropdown-menu/dropdown-menu.vue';
import DropdownMenuContent from '@/components/ui/dropdown-menu/dropdown-menu-content.vue';
import DropdownMenuGroup from '@/components/ui/dropdown-menu/dropdown-menu-group.vue';
import DropdownMenuItem from '@/components/ui/dropdown-menu/dropdown-menu-item.vue';
import DropdownMenuLabel from '@/components/ui/dropdown-menu/dropdown-menu-label.vue';
import DropdownMenuRadioGroup from '@/components/ui/dropdown-menu/dropdown-menu-radio-group.vue';
import DropdownMenuRadioItem from '@/components/ui/dropdown-menu/dropdown-menu-radio-item.vue';
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/dropdown-menu-separator.vue';
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/dropdown-menu-trigger.vue';
import SavedViewNameDialog from '@/components/table/saved-view-name-dialog.vue';
import { writeSavedView, type Naming } from '@/components/table/saved-views-menu';
import { useTranslator } from '@/lib/i18n';
import { useIsVisiting } from '@/lib/writes';
import { cn } from '@/lib/cn';

// The list's saved views: the user's own and those shared with them, each applied by its address. The user saves what
// the list shows, and renames, shares, makes default or deletes their own.
const { views, url, base, layout } = defineProps<{
    views: SavedViews;
    // The page's URL, whose query tells the view that the list shows.
    url: string;
    // The list's address, without its query.
    base: string;
    layout: TableLayout;
}>();

const emit = defineEmits<{
    // Applies the view's address, which the list visits.
    apply: [url: string];
    // Lays the table out as the view keeps it, before its records come.
    layout: [layout: TableLayout];
}>();

const t = useTranslator();
// A change waits for a write or a visit in flight, which it would interrupt.
const visiting = useIsVisiting();
const chosen = ref<string>();
const naming = ref<Naming>();
const deleting = ref<SavedView>();

const active = computed(() => activeView(views.views, url));
// The view that the list shows, or the one that the user last applied and has changed the list from since.
const selected = computed(() => active.value ?? views.views.find((view) => view.id === chosen.value));

const apply = (id: string) => {
    const view = views.views.find((candidate) => candidate.id === id);
    if (!view) return;
    chosen.value = view.id;
    emit('apply', viewUrl(base, view.state.query));
    if (view.state.layout) emit('layout', view.state.layout);
};

const change = (view: SavedView, body: SavedViewWrite) => writeSavedView('patch', savedViewsUrl(base, view.id), body);

// An alert dialog's action dismisses nothing by itself in vue, so the dialog closes here too.
const remove = () => {
    const view = deleting.value;
    if (!view) return;
    void writeSavedView('delete', savedViewsUrl(base, view.id), {});
    deleting.value = undefined;
};

const groups = computed(() => {
    const { mine, shared } = viewGroups(views.views);
    return [
        { name: 'mine', label: t('table.views.mine'), views: mine },
        { name: 'shared', label: t('table.views.shared'), views: shared },
    ].filter((group) => group.views.length > 0);
});

const save = (body: SavedViewWrite): Promise<Record<string, string> | undefined> => {
    const form = naming.value;
    if (!form) return Promise.resolve(undefined);
    return form.kind === 'rename'
        ? change(form.view, body)
        : writeSavedView('post', savedViewsUrl(base), {
              ...body,
              ...(form.kind === 'copy'
                  ? { query: form.view.state.query, layout: form.view.state.layout }
                  : { query: viewQuery(url), layout }),
          });
};
</script>

<template>
    <DropdownMenu>
        <DropdownMenuTrigger>
            <template #render="{ props }">
                <Button v-bind="props" variant="outline" :class="cn('h-control', controlSurface)">
                    <span class="max-w-40 truncate">
                        {{ active ? t('table.views.trigger', { name: active.name }) : t('table.views.label') }}
                    </span>
                </Button>
            </template>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-72">
            <p v-if="groups.length === 0" class="px-2 py-1.5 text-sm text-muted-foreground">
                {{ t('table.views.empty') }}
            </p>
            <DropdownMenuGroup v-for="group in groups" :key="group.name">
                <DropdownMenuLabel>{{ group.label }}</DropdownMenuLabel>
                <DropdownMenuRadioGroup :name="group.name" :value="active?.id ?? ''" @update:value="apply">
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
        :on-submit="save"
        @close="naming = undefined"
    />
    <AlertDialog :open="!!deleting" @update:open="(next) => !next && (deleting = undefined)">
        <AlertDialogContent data-halogen-modal="" class="modal">
            <AlertDialogHeader>
                <AlertDialogTitle>
                    {{ t('table.views.delete_dialog.heading', { name: deleting?.name ?? '' }) }}
                </AlertDialogTitle>
                <AlertDialogDescription>{{ t('table.views.delete_dialog.description') }}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel :class="cn('h-control', controlSurface)">
                    {{ t('actions.cancel') }}
                </AlertDialogCancel>
                <AlertDialogAction variant="destructive" class="h-control" :disabled="visiting" @click="remove">
                    {{ t('table.views.delete_dialog.confirm') }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
