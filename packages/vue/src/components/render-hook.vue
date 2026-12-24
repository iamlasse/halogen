<script setup lang="ts">
import { renderHooksAt, type RenderHook as Hook } from '@halogenhq/core';
import { WhenVisible, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import HostComponent from '@/components/host-component.vue';
import { usePanel, usePlace } from '@/lib/panel-context';

// Most places hold nothing, and leave the page unread.
const { hook, recordKey } = defineProps<{
    hook: Hook;
    // The row's, in a hook of each row of a table.
    recordKey?: string;
}>();

const panel = usePanel();
const place = usePlace();
const page = usePage<{ renderHookProps?: Record<string, unknown> | null }>();

// A component whose props each visit computes for the user on the page waits for the optional shared prop
// `renderHookProps`, which the page asks for once the component scrolls into view.
const items = computed(() => renderHooksAt(panel.value?.renderHooks, place.value).filter((item) => item.hook === hook));
</script>

<template>
    <template v-for="(item, index) in items" :key="`${item.component}-${index}`">
        <HostComponent
            v-if="item.propsKey == null"
            :name="item.component"
            :props="recordKey === undefined ? { props: item.props } : { props: item.props, recordKey }"
        />
        <WhenVisible v-else data="renderHookProps">
            <HostComponent
                v-if="page.props.renderHookProps?.[item.propsKey] !== undefined"
                :name="item.component"
                :props="
                    recordKey === undefined
                        ? { props: page.props.renderHookProps?.[item.propsKey] }
                        : { props: page.props.renderHookProps?.[item.propsKey], recordKey }
                "
            />
        </WhenVisible>
    </template>
</template>
