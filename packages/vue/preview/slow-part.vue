<script setup lang="ts">
// The stand-in for a part whose code arrives late, which the boundary holds a fallback for.
await new Promise((resolve) => setTimeout(resolve, 400));
</script>

<template>
    <span data-halogen-slow-part="">The slow part drew.</span>
</template>
