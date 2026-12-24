<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { loadingEnded, loadingStarted } from '@/lib/loading';

// Counts as loading while it is mounted. It draws nothing.
onMounted(loadingStarted);
onBeforeUnmount(loadingEnded);
</script>

<template />
