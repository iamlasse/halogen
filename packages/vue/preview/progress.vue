<script setup lang="ts">
import { computed } from 'vue';
import Shell from './shell.vue';
import { BATCHES, NOTES, type Status } from './progress';
import { COVERAGE } from './coverage.gen';

// The parity board: the port's state at a glance, at `/progress` — what landed, what walks, what waits, and how much
// of react's surface has a vue counterpart by file.
const CHIP: Record<Status, string> = {
    collected: 'bg-success/10 text-success-foreground',
    walked: 'bg-info/10 text-info-foreground',
    skeleton: 'bg-warning/10 text-warning-foreground',
    queued: 'bg-muted text-muted-foreground',
};

const done = computed(() => Math.round((COVERAGE.lib.done / COVERAGE.lib.of) * 100));
const drawn = computed(() => Math.round((COVERAGE.components.done / COVERAGE.components.of) * 100));
</script>

<template>
    <Shell>
        <div class="mx-auto flex max-w-content flex-col gap-6">
            <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 class="font-heading text-lg font-semibold">Vue parity — progress</h1>
                    <p class="text-sm text-muted-foreground">
                        The fork porting react's panel renderer, slice by slice. Updated with every landing.
                    </p>
                </div>
                <div class="flex gap-3">
                    <div class="rounded-lg border bg-card px-4 py-3 text-card-foreground">
                        <div class="text-2xl font-semibold">
                            {{ COVERAGE.lib.done
                            }}<span class="text-muted-foreground text-base"> / {{ COVERAGE.lib.of }}</span>
                        </div>
                        <div class="text-xs text-muted-foreground">lib files · {{ done }}%</div>
                    </div>
                    <div class="rounded-lg border bg-card px-4 py-3 text-card-foreground">
                        <div class="text-2xl font-semibold">
                            {{ COVERAGE.components.done
                            }}<span class="text-muted-foreground text-base"> / {{ COVERAGE.components.of }}</span>
                        </div>
                        <div class="text-xs text-muted-foreground">components · {{ drawn }}%</div>
                    </div>
                </div>
            </div>
            <section v-for="batch in BATCHES" :key="batch.name" class="rounded-lg border bg-card text-card-foreground">
                <h2 class="border-b px-4 py-2.5 font-heading text-sm font-semibold">{{ batch.name }}</h2>
                <ul class="divide-y">
                    <li
                        v-for="area in batch.areas"
                        :key="area.name"
                        class="flex flex-wrap items-center gap-3 px-4 py-2"
                    >
                        <span :class="['rounded-full px-2 py-0.5 text-xs font-medium capitalize', CHIP[area.status]]">
                            {{ area.status }}
                        </span>
                        <span class="text-sm">{{ area.name }}</span>
                        <span v-if="area.note" class="text-xs text-muted-foreground">{{ area.note }}</span>
                    </li>
                </ul>
            </section>
            <section class="rounded-lg border bg-card px-4 py-3 text-card-foreground">
                <h2 class="pb-2 font-heading text-sm font-semibold">How it ports</h2>
                <ul class="list-disc space-y-1 ps-5 text-sm text-muted-foreground">
                    <li v-for="note in NOTES" :key="note">{{ note }}</li>
                </ul>
            </section>
        </div>
    </Shell>
</template>
