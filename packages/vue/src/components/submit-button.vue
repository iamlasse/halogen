<script setup lang="ts">
import Button from '@/components/patterns/button.vue';

const { pending = false } = defineProps<{
    // While `pending` it is disabled but keeps focus, as UI SDK's Button asks of a form whose submit handler is
    // async.
    pending?: boolean;
}>();
</script>

<template>
    <Button type="submit" :pending="pending">
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </Button>
</template>
