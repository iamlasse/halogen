import { resetLayoutProps, setLayoutProps } from '@inertiajs/vue3';
import { readonly, ref, watch, type Ref } from 'vue';
import { useTranslator } from '@/lib/i18n';

// Whether a challenge takes a recovery code in place of the factor's code, and its switch. While it does, the page's
// description asks for one in place of the factor's instruction.
export function useRecoveryCode(): [Readonly<Ref<boolean>>, (recovery: boolean) => void] {
    const t = useTranslator();
    const recovery = ref(false);
    watch(recovery, (on, _was, onCleanup) => {
        if (!on) return;
        setLayoutProps({ description: t('auth.multi_factor.challenge.recovery') });
        onCleanup(() => resetLayoutProps());
    });
    return [readonly(recovery), (next: boolean) => (recovery.value = next)];
}
