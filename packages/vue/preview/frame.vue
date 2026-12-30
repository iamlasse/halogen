<script lang="ts">
import type { ActionsEndpoint } from '@halogenhq/core';
import { isScene, sceneKind, type FormScene, type NotificationScene, type Scene } from '@halogenhq/conformance/scene';
import english from '@halogenhq/core/lang/en.json';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import InfolistRenderer from '@/components/infolist-renderer.vue';
import RenderHook from '@/components/render-hook.vue';
import Loading from '@/components/loading.vue';
import Toaster, { toaster } from '@/components/toaster.vue';
import FormRenderer from '@/components/form/form-renderer.vue';
import FrameList from './frame-list.vue';
import { registerCatalog } from '@halogenhq/core';
import { catalogUrl } from './frame-scene';
import { ActionTrigger } from '@/components/actions/action-trigger';
import { toast } from '@/lib/toast';
import { useFormStore } from '@/lib/use-form-store';

// The frozen scene's messages, as the panel's pages read them.
registerCatalog(catalogUrl, english);

// The kinds the ported renderer draws. The others say so in their place, until their components land.
const DRAWN = new Set(['form', 'infolist', 'notification', 'renderHook']);

// `bottom-4` and `top-4` in the toaster's region.
const TOAST_INSET = 16;
</script>

<script setup lang="ts">
const props = defineProps<{ scene: Scene }>();

const kind = computed(() => sceneKind(props.scene));
const drawn = computed(() => DRAWN.has(kind.value));

// A form on the wire's shapes, its actions' states among its props.
const form = computed(() => (isScene(props.scene, 'form') ? props.scene : null));
const formActions = computed((): ActionsEndpoint => ({
    url: '/admin/posts/form-actions',
    action: 'create',
    states: form.value?.props?.formActions ?? {},
}));
const formStore = useFormStore(() => ({
    components: form.value?.form.components ?? [],
    operation: form.value?.operation ?? 'create',
    record: form.value?.operation === 'create' ? undefined : form.value?.record,
    errors: form.value?.props?.errors,
    live: form.value?.props?.live,
    actions: formActions.value,
}));

// Over a box as tall as the toasts' stack, since the toaster's region is fixed to the window, which is the frame, as
// tall as what it draws. The scene counts as loading until `toast()` has added every toast. A `ResizeObserver` follows
// the stack when the frame's width or a font that loads wraps the text anew.
const toasts = computed(() => (isScene(props.scene, 'notification') ? props.scene.toasts : []));
const stack = ref<HTMLElement | null>(null);
const stackHeight = ref(0);
const added = ref(false);
onMounted(async () => {
    if (!toasts.value.length) return;
    await Promise.all(toasts.value.map((notification) => toast({ ...notification, duration: 'persistent' })));
    added.value = true;
    const element = stack.value;
    if (!element) return;
    const measure = () => {
        const shown = [...element.querySelectorAll<HTMLElement>('[data-slot="toast-content"]')];
        const tallest = Math.max(0, ...shown.map((content) => content.scrollHeight));
        stackHeight.value = tallest && tallest + (shown.length - 1) * 12 + 2 * TOAST_INSET;
    };
    const resizes = new ResizeObserver(measure);
    const parts = new MutationObserver(() => {
        for (const part of element.querySelectorAll('[data-slot="toast-content"] > *')) resizes.observe(part);
    });
    parts.observe(element, { childList: true, subtree: true });
    measure();
    onBeforeUnmount(() => {
        parts.disconnect();
        resizes.disconnect();
    });
});
onBeforeUnmount(() => toaster.dismiss());
</script>

<template>
    <template v-if="isScene(scene, 'notification')">
        <div ref="stack" :style="{ height: stackHeight ? `${stackHeight}px` : undefined }">
            <Toaster />
            <Loading v-if="toasts.length && !added" />
        </div>
    </template>
    <InfolistRenderer
        v-else-if="isScene(scene, 'infolist')"
        :infolist="scene.infolist"
        :record="scene.record"
        :entry-urls="scene.props?.entryUrls ?? {}"
    >
        <template #suffixAction="{ action, state }">
            <ActionTrigger
                v-if="state"
                :action="action"
                :state="state"
                :view="action.icon ? 'iconButton' : 'link'"
                :running="false"
                :on-run="() => {}"
            />
        </template>
        <template #headerAction="{ action, state }">
            <ActionTrigger
                v-if="state"
                :action="action"
                :state="state"
                view="button"
                :running="false"
                :on-run="() => {}"
            />
        </template>
    </InfolistRenderer>
    <FormRenderer
        v-else-if="form && isScene(scene, 'form')"
        :store="formStore"
        resource-url="/admin/posts"
        :columns="form.form.columns"
        :option-labels="form.props?.optionLabels"
        :entry-urls="form.props?.entryUrls"
        :record-key="form.operation === 'create' ? undefined : '1'"
        :files="{ target: { resource: 'posts', record: form.operation === 'create' ? undefined : '1' } }"
    />
    <FrameList v-else-if="isScene(scene, 'list')" :scene="scene" />
    <RenderHook v-else-if="isScene(scene, 'renderHook')" :hook="scene.hook" />
    <p
        v-else
        data-halogen-undrawn=""
        role="status"
        class="rounded-lg border border-dashed p-4 text-sm text-muted-foreground"
    >
        The vue renderer does not draw this region yet: <code class="font-mono text-foreground">{{ kind }}</code>. Its
        components land with a later slice.
    </p>
</template>
