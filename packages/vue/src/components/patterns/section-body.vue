<script setup lang="ts">
// A card's body, which lays out what it holds by the card's own width.
</script>

<template>
    <div data-slot="section-body" class="@container min-w-0 p-(--section-inset)">
        <slot />
    </div>
</template>
