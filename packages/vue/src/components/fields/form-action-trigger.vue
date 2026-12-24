<script setup lang="ts">
import type { FormAction, FormStore, RecordActionState } from '@halogenhq/core';
import { colorClass } from '@halogenhq/core';
import { LoaderCircleIcon } from '@lucide/vue';
import { computed, ref } from 'vue';
import ActionIcon from '@/components/actions/action-icon.vue';
import { actionLabel } from '@/components/actions/builtin-actions';
import ActionTrigger from '@/components/actions/action-trigger.vue';
import { controlSurface } from '@/components/fields/control-state';
import type { FormActionsPlace } from '@/components/fields/form-actions';
import Tip from '@/components/patterns/tip.vue';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import InputGroupButton from '@/components/ui/input-group/input-group-button.vue';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import { useSnapshot } from '@/lib/use-snapshot';

const { action, state, store, place } = defineProps<{
    action: FormAction;
    state: RecordActionState;
    store: FormStore;
    place: FormActionsPlace;
}>();

const t = useTranslator();

const confirming = ref(false);

// While an action runs on the server, its trigger spins and the others wait.
const runningAction = useSnapshot(store, (form) => form.runningAction);
const running = computed(() => runningAction.value === action.name);
const waiting = computed((): RecordActionState => ({
    ...state,
    disabled: state.disabled || (runningAction.value !== null && !running.value),
}));

const label = computed(() => actionLabel(action, t));

const run = () => {
    if (state.authorizationNotification) {
        return void toast({ status: 'danger', title: state.authorizationNotification });
    }
    if (action.requiresConfirmation) confirming.value = true;
    else store.runAction(action);
};

const confirm = () => {
    confirming.value = false;
    store.runAction(action);
};

// An affix's button shows the action's icon, or its label beside it. A disabled one stays focusable, so that its
// tooltip can tell why.
const iconOnly = computed(() => action.view === 'iconButton' || (!action.view && !!action.icon));
const tooltip = computed(() => waiting.value.tooltip ?? action.tooltip ?? (iconOnly.value ? label.value : undefined));
</script>

<template>
    <template v-if="place === 'affix'">
        <Tip v-if="tooltip" :text="tooltip" type="label">
            <template #trigger="{ props: tipProps }">
                <InputGroupButton
                    v-bind="tipProps"
                    :size="iconOnly ? 'icon-xs' : 'xs'"
                    :aria-label="iconOnly ? label : undefined"
                    :disabled="waiting.disabled === true || running"
                    focusable-when-disabled
                    :aria-busy="running || undefined"
                    class="data-disabled:cursor-not-allowed data-disabled:opacity-50"
                    @click="run"
                >
                    <LoaderCircleIcon v-if="running" class="animate-spin" />
                    <ActionIcon v-else :action />
                    <template v-if="!iconOnly">{{ label }}</template>
                </InputGroupButton>
            </template>
        </Tip>
        <InputGroupButton
            v-else
            :size="iconOnly ? 'icon-xs' : 'xs'"
            :aria-label="iconOnly ? label : undefined"
            :disabled="waiting.disabled === true || running"
            focusable-when-disabled
            :aria-busy="running || undefined"
            class="data-disabled:cursor-not-allowed data-disabled:opacity-50"
            @click="run"
        >
            <LoaderCircleIcon v-if="running" class="animate-spin" />
            <ActionIcon v-else :action />
            <template v-if="!iconOnly">{{ label }}</template>
        </InputGroupButton>
    </template>
    <ActionTrigger
        v-else
        :action="action"
        :state="waiting"
        :view="place === 'hint' ? 'link' : 'button'"
        :hint="place === 'hint'"
        :running
        @run="run"
    />
    <AlertDialog v-if="action.requiresConfirmation" :open="confirming" @update:open="confirming = $event">
        <AlertDialogContent class="modal">
            <AlertDialogHeader>
                <AlertDialogTitle class="outline-none">{{ action.modalHeading ?? label }}</AlertDialogTitle>
                <AlertDialogDescription>
                    {{ action.modalDescription ?? t('actions.modal.confirmation') }}
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel :class="cn('h-control', controlSurface)">{{
                    t('actions.cancel')
                }}</AlertDialogCancel>
                <AlertDialogAction
                    :class="cn('h-control', colorClass(action.color ?? 'primary', 'solid'))"
                    @click="confirm"
                >
                    {{ action.modalSubmitActionLabel ?? label }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
