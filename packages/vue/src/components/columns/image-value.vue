<script setup lang="ts">
import { computed } from 'vue';
import Placeholder from '@/components/columns/placeholder.vue';
import { OVERLAP, RING, type ImageFormat } from '@/components/columns/image-format';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// The images of a column or entry: one, or the stack or row of a list, cut to its limit with the rest counted.
const {
    format,
    value,
    size: fallbackSize,
    placeholder,
} = defineProps<{
    format: ImageFormat;
    value: unknown;
    // The height that a column's cell or an entry asks for, where the format's own `size` doesn't set one.
    size: number;
    placeholder?: string | null;
}>();

const t = useTranslator();

const sources = computed(() => {
    const urls = (Array.isArray(value) ? value : [value]).filter(
        (url): url is string => typeof url === 'string' && url !== '',
    );
    return urls.length || !format.defaultUrl ? urls : [format.defaultUrl];
});
const shown = computed(() => (format.limit ? sources.value.slice(0, format.limit) : sources.value));
const more = computed(() => sources.value.length - shown.value.length);
const height = computed(() => format.size ?? fallbackSize);
const cropped = computed(() => format.circular || format.square || format.stacked);
const width = computed(() => format.imageWidth ?? (cropped.value ? height.value : 'auto'));
</script>

<template>
    <Placeholder v-if="!sources.length" :text="placeholder" />
    <span v-else :class="cn('inline-flex items-center', format.wrap && 'flex-wrap', !format.stacked && 'gap-1')">
        <img
            v-for="(url, index) in shown"
            :key="index"
            :src="url"
            :alt="format.decorative ? '' : (format.alt ?? '')"
            loading="lazy"
            :style="{
                height: `${height}px`,
                width: typeof width === 'number' ? `${width}px` : width,
                ...(format.stacked && {
                    marginInlineStart: index ? `${-(format.overlap ?? OVERLAP)}px` : '0px',
                    boxShadow: `0 0 0 ${format.ring ?? RING}px var(--color-background)`,
                }),
            }"
            :class="cn('max-w-none object-cover', format.circular ? 'rounded-full' : 'rounded-sm')"
        />
        <span v-if="more > 0" :class="cn('text-xs text-muted-foreground', format.stacked && 'ps-3')">
            {{ t('table.list.more', { count: more }) }}
        </span>
    </span>
</template>
