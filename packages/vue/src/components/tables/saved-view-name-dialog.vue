<script setup lang="ts">
import { isBlankText, type SavedView, type SavedViewWrite } from '@halogenhq/core';
import { ref } from 'vue';
import { useTranslator } from '@/lib/i18n';
import { useIsVisiting } from '@/lib/writes';
import Button from '@/components/patterns/button.vue';
import ResponsiveDialog from '@/components/patterns/responsive-dialog.vue';
import Checkbox from '@/components/ui/checkbox.vue';
import DialogContent from '@/components/ui/dialog/dialog-content.vue';
import DialogDescription from '@/components/ui/dialog/dialog-description.vue';
import DialogFooter from '@/components/ui/dialog/dialog-footer.vue';
import DialogHeader from '@/components/ui/dialog/dialog-header.vue';
import DialogTitle from '@/components/ui/dialog/dialog-title.vue';
import Field from '@/components/ui/field/field.vue';
import FieldContent from '@/components/ui/field/field-content.vue';
import FieldError from '@/components/ui/field/field-error.vue';
import FieldGroup from '@/components/ui/field/field-group.vue';
import FieldLabel from '@/components/ui/field/field-label.vue';
import Input from '@/components/ui/input.vue';
import SubmitButton from '@/components/submit-button.vue';
import { fieldSurface } from '@/components/fields/control-state';

// As the server validates it.
const MAX_NAME_LENGTH = 255;

const { naming, canShare, save } = defineProps<{
    naming: { kind: 'save' } | { kind: 'copy'; view: SavedView } | { kind: 'rename'; view: SavedView };
    canShare: boolean;
    // Writes the view, and answers the fields that the server refused.
    save: (body: SavedViewWrite) => Promise<Record<string, string> | undefined>;
}>();

const emit = defineEmits<{ close: [] }>();

const t = useTranslator();
const visiting = useIsVisiting();
const open = ref(true);
const name = ref(naming.kind === 'save' ? '' : naming.view.name);
const isDefault = ref(false);
const shared = ref(false);
const errors = ref<Record<string, string>>({});
const processing = ref(false);
const renaming = naming.kind === 'rename';
const heading =
    naming.kind === 'save'
        ? t('table.views.dialog.save')
        : t(renaming ? 'table.views.dialog.rename' : 'table.views.dialog.copy', { name: naming.view.name });

const submit = async (event: Event) => {
    event.preventDefault();
    if (isBlankText(name.value) || visiting.value || processing.value) return;
    processing.value = true;
    const failed = await save(
        renaming
            ? { name: name.value }
            : { name: name.value, isDefault: isDefault.value, shared: canShare && shared.value },
    );
    processing.value = false;
    if (failed) errors.value = failed;
    else open.value = false;
};
</script>

<template>
    <ResponsiveDialog
        :open="open"
        @update:open="(next) => !processing && (open = next)"
        @open-change-complete="(next) => !next && emit('close')"
    >
        <DialogContent class="responsive-dialog modal sm:max-w-md!">
            <form class="contents" @submit="submit">
                <DialogHeader>
                    <DialogTitle>{{ heading }}</DialogTitle>
                    <DialogDescription v-if="!renaming">{{ t('table.views.dialog.description') }}</DialogDescription>
                </DialogHeader>
                <FieldGroup>
                    <Field :data-invalid="!!errors.name || undefined">
                        <FieldLabel>{{ t('table.views.dialog.name') }}</FieldLabel>
                        <Input
                            v-model="name"
                            :maxlength="MAX_NAME_LENGTH"
                            required
                            autocomplete="off"
                            :aria-invalid="!!errors.name || undefined"
                            :class="fieldSurface"
                        />
                        <FieldError>{{ errors.name }}</FieldError>
                    </Field>
                    <Field v-if="!renaming" orientation="horizontal">
                        <Checkbox :model-value="isDefault" @update:model-value="(on) => (isDefault = on === true)" />
                        <FieldContent>
                            <FieldLabel class="font-normal">{{ t('table.views.dialog.default') }}</FieldLabel>
                        </FieldContent>
                    </Field>
                    <Field v-if="!renaming && canShare" orientation="horizontal">
                        <Checkbox :model-value="shared" @update:model-value="(on) => (shared = on === true)" />
                        <FieldContent>
                            <FieldLabel class="font-normal">{{ t('table.views.dialog.share') }}</FieldLabel>
                        </FieldContent>
                    </Field>
                </FieldGroup>
                <DialogFooter>
                    <Button type="button" variant="outline" :disabled="processing" @click="open = false">
                        {{ t('actions.cancel') }}
                    </Button>
                    <SubmitButton :pending="processing" :disabled="isBlankText(name) || visiting">
                        {{ t('table.views.dialog.submit') }}
                    </SubmitButton>
                </DialogFooter>
            </form>
        </DialogContent>
    </ResponsiveDialog>
</template>
