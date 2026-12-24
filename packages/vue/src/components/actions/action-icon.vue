<script setup lang="ts">
import {
    EyeIcon,
    DownloadIcon,
    LinkIcon,
    PencilIcon,
    PlusIcon,
    RotateCcwIcon,
    Trash2Icon,
    UnlinkIcon,
    UploadIcon,
} from '@lucide/vue';
import type { Component, HTMLAttributes } from 'vue';
import { computed } from 'vue';
import AliasedIcon from '@/components/aliased-icon.vue';
import Icon from '@/components/icon.vue';
import { ACTION_ICONS, builtinName, type BuiltinActionName } from '@/components/actions/builtin-actions';
import type { Action } from '@halogenhq/core';

// A built-in's icon stands for its label or marks a menu's item, as Filament's table and grouped icons do: beside a
// label that the trigger shows, it repeats what the label says.
const {
    action,
    labelled = false,
    class: className,
} = defineProps<{
    action: Action;
    labelled?: boolean;
    class?: HTMLAttributes['class'];
}>();

const FALLBACKS: Record<BuiltinActionName, Component> = {
    edit: PencilIcon,
    view: EyeIcon,
    delete: Trash2Icon,
    create: PlusIcon,
    attach: LinkIcon,
    detach: UnlinkIcon,
    associate: LinkIcon,
    dissociate: UnlinkIcon,
    export: DownloadIcon,
    import: UploadIcon,
    restore: RotateCcwIcon,
    'force-delete': Trash2Icon,
};

const builtin = computed(() => builtinName(action));
</script>

<template>
    <AliasedIcon
        v-if="builtin && !labelled"
        :alias="ACTION_ICONS[builtin]"
        :fallback="FALLBACKS[builtin]"
        :class="className"
    />
    <Icon v-else-if="action.icon" :name="action.icon" :class="className" />
</template>
