<script lang="ts">
const KEYS = '/';
</script>

<script setup lang="ts">
import { useShortcutHint } from '@ui-sdk/vue/shortcuts';
import { SearchIcon, XIcon } from '@lucide/vue';
import { ref, toRef } from 'vue';
import { fieldSurface } from '@/components/fields/control-state';
import AliasedIcon from '@/components/aliased-icon.vue';
import Button from '@/components/patterns/button.vue';
import Input from '@/components/ui/input.vue';
import Kbd from '@/components/ui/kbd/kbd.vue';
import { useTranslator } from '@/lib/i18n';
import { useKeyBindings, useSingleKeyShortcuts } from '@/lib/use-key-bindings';
import { cn } from '@/lib/cn';

const {
    value,
    placeholder,
    hasShortcut = false,
} = defineProps<{
    value: string;
    placeholder?: string;
    // One list of the page, never a table that another page embeds, which it may have several of.
    hasShortcut?: boolean;
}>();

const emit = defineEmits<{
    'update:value': [value: string];
    clear: [];
    blur: [event: FocusEvent];
    keydown: [event: KeyboardEvent];
}>();

const t = useTranslator();
const box = ref<HTMLElement | null>(null);
const hint = useShortcutHint(KEYS);
const [singleKeys] = useSingleKeyShortcuts();
const focus = () => box.value?.querySelector('input')?.focus();
useKeyBindings(
    toRef(() =>
        hasShortcut
            ? [
                  {
                      id: 'halogen:list-search',
                      label: t('table.search_list'),
                      keys: KEYS,
                      run: focus,
                  },
              ]
            : [],
    ),
);
const showsKey = hasShortcut && singleKeys.value;

// Escape clears the search, and leaves an empty one's key to what the list sits in, such as a dialog.
const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || value === '') return emit('keydown', event);
    event.preventDefault();
    event.stopPropagation();
    emit('clear');
};
</script>

<template>
    <div ref="box" class="relative min-w-0 flex-1 basis-40 @md/list:max-w-sm">
        <AliasedIcon
            alias="tablesSearchField"
            :fallback="SearchIcon"
            class="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
        />
        <Input
            :model-value="value"
            :placeholder="placeholder"
            :aria-label="t('table.search')"
            :aria-keyshortcuts="showsKey ? hint.ariaKeyshortcuts.value : undefined"
            maxlength="1000"
            :class="
                cn(
                    'h-control ps-8 text-ellipsis',
                    value !== '' ? 'pe-8' : showsKey && 'pointer-fine:pe-9',
                    fieldSurface,
                )
            "
            @update:model-value="emit('update:value', $event)"
            @blur="emit('blur', $event)"
            @keydown="onKeyDown"
        />
        <Button
            v-if="value !== ''"
            variant="ghost"
            icon-only
            size="xs"
            class="absolute end-1 top-1/2 hit-area -translate-y-1/2 text-muted-foreground"
            :aria-label="t('table.clear_search')"
            @click="
                () => {
                    emit('clear');
                    focus();
                }
            "
        >
            <XIcon aria-hidden="true" />
        </Button>
        <Kbd
            v-else-if="showsKey"
            aria-hidden="true"
            class="absolute end-1.5 top-1/2 hidden -translate-y-1/2 pointer-fine:inline-flex"
        >
            {{ hint.text }}
        </Kbd>
    </div>
</template>
