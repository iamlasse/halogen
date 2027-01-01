<script setup lang="ts">
import type { MultiFactorAuthenticationProviderState } from '@halogenhq/core';
import { ShieldCheckIcon } from '@lucide/vue';
import Button from '@/components/patterns/button.vue';
import { controlSurface } from '@/components/fields/control-state';
import FactorRow from '@/components/multi-factor-factor.vue';
import Icon from '@/components/icon.vue';
import { cn } from '@/lib/cn';
import { useActionRunner } from '@/components/actions/action-runner';

// Of the host's or a plugin's own, such as codes by text message. The server offers the user its actions, such as
// setting it up. An action that opens a modal shows nothing yet: the action modal waits for its slice.
const { base, provider } = defineProps<{ base: string; provider: MultiFactorAuthenticationProviderState }>();

const url = `${base}/${encodeURIComponent(provider.id)}`;
const runner = useActionRunner(() => ({ slug: provider.id, resourceUrl: url }));

const endpoint = (action: { name: string }) => `${url}/actions/${encodeURIComponent(action.name)}`;
// The action's own button, which the modal it may open gives the focus back to.
const trigger = (event: MouseEvent) => event.currentTarget as HTMLElement | null;
</script>

<template>
    <FactorRow :title="provider.label" :state="provider.isEnabled ? 'on' : 'off'">
        <template #icon>
            <ShieldCheckIcon class="size-4" />
        </template>
        <Button
            v-for="action in provider.actions ?? []"
            :key="action.name"
            type="button"
            size="sm"
            :variant="action.color === 'danger' ? 'danger' : 'outline'"
            :tinted="action.color === 'danger'"
            :class="cn('h-control-sm', action.color !== 'danger' && controlSurface)"
            :disabled="runner.running.value === endpoint(action)"
            @click="runner.run(action, endpoint(action), trigger($event))"
        >
            <Icon v-if="action.icon" :name="action.icon" />
            {{ action.label }}
        </Button>
    </FactorRow>
</template>
