import { computed } from 'vue';
import { useSidebar } from '@/components/ui/sidebar';
import { useIsBelow } from '@/lib/use-breakpoint';
import { usePanel } from '@/lib/panel-context';

// The registry's sidebar switches at its own `md` alone, and the panel's at its `sidebar.breakpoint`, so the shell
// decides here, and keeps the open state of the sidebar over the page in the primitive's `openMobile`, which its own
// sheet uses below `md`.
export function useShellSidebar() {
    const panel = usePanel();
    const sidebar = useSidebar();
    const below = useIsBelow(() => panel.value.sidebar?.breakpoint ?? 'lg');
    const overPage = computed(() => below.value || sidebar.isMobile.value);
    return {
        overPage,
        // Docked and collapsed to its icons or out of the page.
        collapsed: computed(() => sidebar.state.value === 'collapsed' && !overPage.value),
        // The sidebar over the page or the docked one, whichever the toggle controls.
        expanded: computed(() => (overPage.value ? sidebar.openMobile.value : sidebar.open.value)),
        openOverPage: sidebar.openMobile,
        setOpenOverPage: sidebar.setOpenMobile,
        toggle: () => {
            if (overPage.value) sidebar.setOpenMobile(!sidebar.openMobile.value);
            else sidebar.setOpen(!sidebar.open.value);
        },
    };
}
