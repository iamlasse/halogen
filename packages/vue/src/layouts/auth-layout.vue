<script setup lang="ts">
import { MAX_WIDTHS } from '@halogenhq/core';
import { Head } from '@inertiajs/vue3';
import type { LayoutProps } from '@/types';
import { computed } from 'vue';
import BrandLogo from '@/components/brand-logo.vue';
import RenderHook from '@/components/render-hook.vue';
import CardContent from '@/components/ui/card/card-content.vue';
import CardHeader from '@/components/ui/card/card-header.vue';
import Card from '@/components/ui/card/card.vue';
import CardTitle from '@/components/ui/card/card-title.vue';
import { cn } from '@/lib/cn';
import { usePanel } from '@/lib/panel-context';

// The card that every page of the panel's auth draws in, under the brand.
const props = defineProps<LayoutProps>();

const panel = usePanel();
const width = computed(() => MAX_WIDTHS[panel.value.simplePageMaxContentWidth ?? 'sm']);
</script>

<template>
    <main
        :data-halogen-density="panel.density"
        class="flex min-h-svh flex-col items-center justify-center gap-region bg-background p-page"
    >
        <Head :title="`${props.title} · ${panel.brandName}`" />
        <RenderHook hook="headEnd" />
        <div :class="cn('flex w-full flex-col items-start gap-region', width)">
            <BrandLogo v-if="panel.brandLogo" :panel class="items-start" />
            <div v-else class="flex items-center gap-2.5 text-label font-semibold">
                <BrandLogo :panel monogram />
                {{ panel.brandName }}
            </div>
            <Card data-halogen-card="" data-halogen-auth-card="" class="auth-card w-full">
                <CardHeader>
                    <CardTitle>
                        <h1 class="page-title">{{ props.title }}</h1>
                    </CardTitle>
                    <p v-if="props.description" class="mt-1 text-sm text-pretty text-muted-foreground">
                        {{ props.description }}
                    </p>
                </CardHeader>
                <CardContent><slot /></CardContent>
            </Card>
        </div>
        <RenderHook hook="bodyEnd" />
    </main>
</template>
