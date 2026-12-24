<script setup lang="ts">
import { colorClass, type Color, type Icon as IconName } from '@halogenhq/core';
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';
import Icon from '@/components/icon.vue';
import Switch from '@/components/ui/switch.vue';
import { cn } from '@/lib/cn';

// The look of the switch: the thumb's icons and the tracks' tones.
export type SwitchLook = {
    onIcon?: IconName;
    offIcon?: IconName;
    onColor?: Color;
    offColor?: Color;
};

// A switch whose thumb shows `onIcon` or `offIcon` for the current state, and whose track takes `onColor` or
// `offColor`, `primary` and `gray` unless the look sets them. A toggle field and a toggle column share it. The look
// rides in one object, which the giant icon-name union survives only inside.
const {
    look = {},
    checked,
    class: className,
} = defineProps<{
    look?: SwitchLook;
    checked?: boolean;
    class?: HTMLAttributes['class'];
}>();

defineOptions({ inheritAttrs: false });

const on = computed(() => checked === true);
const icon = computed(() => (on.value ? look.onIcon : look.offIcon));
const onTrack = computed(() => look.onColor ?? 'primary');
const offTrack = computed(() => look.offColor ?? 'gray');
</script>

<template>
    <span class="relative inline-flex w-fit shrink-0">
        <Switch
            v-bind="$attrs"
            :checked="on"
            :class="cn(on ? colorClass(onTrack, 'checked') : colorClass(offTrack, 'unchecked'), className)"
        />
        <!-- One colour at a time, since each binds the one tone that the track reads. -->
        <span
            v-if="icon"
            aria-hidden="true"
            data-slot="toggle-icon"
            :class="
                cn(
                    'pointer-events-none absolute top-1/2 flex size-2.5 -translate-y-1/2 overflow-hidden [&>svg]:size-full',
                    on ? 'end-1' : 'start-1',
                    colorClass(on ? onTrack : offTrack, 'solidText'),
                )
            "
        >
            <Icon :name="icon" />
        </span>
    </span>
</template>
