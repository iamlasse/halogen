<script setup lang="ts">
import type { RecordChange } from '@halogenhq/core/realtime';
import { computed } from 'vue';
import Banner from '@/components/patterns/banner.vue';
import Button from '@/components/ui/button.vue';
import { controlSurface } from '@/components/fields/control-state';
import { cn } from '@/lib/cn';
import { useTranslator } from '@/lib/i18n';

// Shows where another user's save changed a field that the user changed too, or once they deleted the record. A save
// that conflicts with nothing is in the form already, and says nothing.
const { change, conflicts } = defineProps<{
    change: RecordChange | null;
    conflicts: number;
}>();

const emit = defineEmits<{ review: [] }>();

const t = useTranslator();
const name = computed(() => change?.by?.name ?? t('realtime.someone'));
</script>

<template>
    <Banner v-if="change && (change.deleted || conflicts > 0)" :tone="change.deleted ? 'danger' : 'warning'">
        <template v-if="!change.deleted" #actions>
            <Button
                type="button"
                variant="outline"
                size="sm"
                :class="cn('h-control-sm', controlSurface)"
                @click="emit('review')"
            >
                {{ t('realtime.review_changes') }}
            </Button>
        </template>
        {{ change.deleted ? t('realtime.deleted_by', { name }) : t('realtime.saved_by', { name }) }}
    </Banner>
</template>
