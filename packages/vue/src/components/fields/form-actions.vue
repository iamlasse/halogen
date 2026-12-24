<script setup lang="ts">
import type { FormAction } from '@halogenhq/core';
import { computed, defineAsyncComponent, h, type Component } from 'vue';
import type { HTMLAttributes } from 'vue';
import type { FormActionsPlace } from '@/components/fields/form-actions';
import { useFormContext, useShownActions, type ShownAction } from '@/components/fields/form-actions';
import InputGroupAddon from '@/components/ui/input-group/input-group-addon.vue';
import Skeleton from '@/components/ui/skeleton.vue';
import { cn } from '@/lib/cn';

// What holds each place while the triggers load.
const LOADING_CLASS: Record<FormActionsPlace, string> = {
    hint: 'h-5 w-16',
    affix: 'size-6',
    row: 'h-control w-24',
};

const {
    actions = null,
    place,
    align = 'inline-start',
    class: className,
} = defineProps<{
    actions?: FormAction[] | null;
    place: FormActionsPlace;
    // Where an affix's triggers sit in the input group, which follows the affix they belong to.
    align?: 'inline-start' | 'inline-end';
    class?: HTMLAttributes['class'];
}>();

// The triggers, with the action's menu, tooltip and confirmation, load with the first action that shows, so that a
// form without actions, such as the login form, loads none of them.
const FormActionTrigger: Component = defineAsyncComponent({
    loader: () => import('./form-action-trigger.vue'),
    loadingComponent: () => h(Skeleton, { class: LOADING_CLASS[place] }),
});

const store = useFormContext();
const shown = store ? useShownActions(store, () => actions ?? []) : computed<ShownAction[]>(() => []);
</script>

<!-- `useShownActions` reads the form's snapshot, which changes only when the store says so, so an action whose state
     the form drops stops drawing without the place drawing empty. -->
<template>
    <span v-if="place === 'hint' && store && shown.length > 0" class="flex items-center gap-2">
        <FormActionTrigger v-for="{ action, state } in shown" :key="action.name" :action :state :store :place />
    </span>
    <InputGroupAddon v-else-if="place === 'affix' && store && shown.length > 0" :align>
        <FormActionTrigger v-for="{ action, state } in shown" :key="action.name" :action :state :store :place />
    </InputGroupAddon>
    <div
        v-else-if="place === 'row' && store && shown.length > 0"
        :class="cn('flex flex-wrap items-center gap-2', className)"
    >
        <FormActionTrigger v-for="{ action, state } in shown" :key="action.name" :action :state :store :place />
    </div>
</template>
