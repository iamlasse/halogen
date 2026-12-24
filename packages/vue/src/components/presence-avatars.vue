<script setup lang="ts">
import { initials, type PresenceMember } from '@halogenhq/core';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import Avatar from '@/components/ui/avatar/avatar.vue';
import AvatarFallback from '@/components/ui/avatar/avatar-fallback.vue';
import AvatarGroup from '@/components/ui/avatar/avatar-group.vue';
import AvatarGroupCount from '@/components/ui/avatar/avatar-group-count.vue';
import AvatarImage from '@/components/ui/avatar/avatar-image.vue';
import Tip from '@/components/patterns/tip.vue';
import { cn } from '@/lib/cn';

// A group counts the members past it.
const SHOWN = 3;

const {
    members,
    size = 'default',
    label,
    class: className,
} = defineProps<{
    members: PresenceMember[];
    size?: 'default' | 'sm';
    // `label` names the group, and each member's tooltip their avatar.
    label: string;
    class?: HTMLAttributes['class'];
}>();

const rest = computed(() => members.length - SHOWN);
</script>

<template>
    <AvatarGroup v-if="members.length > 0" role="group" :aria-label="label" :class="className">
        <Tip v-for="member in members.slice(0, SHOWN)" :key="String(member.id)" :text="member.name" type="label">
            <template #trigger="{ props: tipProps }">
                <Avatar v-bind="tipProps" :size role="img">
                    <AvatarImage v-if="member.avatarUrl" :src="member.avatarUrl" alt="" />
                    <!-- An image, which the tooltip may name: a plain element may not take a name. -->
                    <AvatarFallback aria-hidden="true">{{ initials(member.name) }}</AvatarFallback>
                </Avatar>
            </template>
        </Tip>
        <AvatarGroupCount v-if="rest > 0" :class="cn(size === 'sm' && 'size-6 text-xs')">+{{ rest }}</AvatarGroupCount>
    </AvatarGroup>
</template>
