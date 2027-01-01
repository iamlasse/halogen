<script setup lang="ts">
import { PartLoadError } from '@halogenhq/core/part-load-error';

// The stand-in for a part whose code didn't arrive.
throw new PartLoadError('the fixture part never loads');
</script>

<template>
    <span>never drawn</span>
</template>
