import { ChevronRightIcon } from '@lucide/vue';
import { h, type VNode } from 'vue';
import { disclosureToggle } from '@/components/fields/control-state';
import Button from '@/components/ui/button.vue';
import { cn } from '@/lib/cn';

export type GroupProps = {
    title: string;
    collapsible: boolean;
    collapsed: boolean;
    onToggle: () => void;
};

// A group's title, which folds and unfolds it where the group lets the user.
export function GroupTitle({ title, collapsible, collapsed, onToggle }: GroupProps): VNode {
    if (!collapsible) return h('span', { class: 'font-medium' }, title);
    return h(
        Button,
        {
            type: 'button',
            variant: 'ghost',
            size: 'sm',
            class: cn('-ms-2', disclosureToggle),
            'aria-expanded': !collapsed,
            onClick: onToggle,
        },
        [
            h(ChevronRightIcon, {
                'aria-hidden': 'true',
                class: cn(
                    'transition-transform duration-(--duration-fast) motion-reduce:transition-none',
                    collapsed ? 'rtl:rotate-180' : 'rotate-90',
                ),
            }),
            h('span', { class: 'font-medium' }, title),
        ],
    );
}

// A group's heading where the records show as cards, which have no row to head.
export function groupHeading(group: GroupProps): VNode {
    return h(
        'h3',
        { 'data-group-row': '', class: 'flex min-h-control items-center rounded-md bg-inset px-3 text-sm' },
        [GroupTitle(group)],
    );
}
