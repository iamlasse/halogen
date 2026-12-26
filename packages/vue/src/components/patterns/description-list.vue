<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

const { items, class: className } = defineProps<{
    items: { key: string; label: string; value: string }[];
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <!-- Label and value pairs, each stacked, and side by side once the list has the room. -->
    <div :class="cn('description-list', className)">
        <dl>
            <div v-for="item in items" :key="item.key">
                <dt>{{ item.label }}</dt>
                <dd>{{ item.value }}</dd>
            </div>
        </dl>
    </div>
</template>
