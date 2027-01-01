<script setup lang="ts">
import { Select as SelectPrimitive } from '@ui-sdk/vue/select';
</script>

<template>
    <SelectPrimitive>
        <template v-for="(_, slot) in $slots" #[slot]="scope">
            <slot :name="slot" v-bind="scope ?? {}" />
        </template>
    </SelectPrimitive>
</template>
