import type { Action, FormValues } from '@halogenhq/core';
import type { LoadedModal, RunOptions } from '@halogenhq/core/action-run';
import type { UploadOwner } from '@/lib/use-action-runner';

// The props of either modal, as react's ActionModalProps.
export type ActionModalProps = {
    action: Action;
    url: string;
    // The action's name, as the modal reads its record and uploads under it: a footer action's after its parent's.
    name: string;
    // The resource's URL, or a relation manager's, under which the modal reads its record.
    resourceUrl: string;
    slug: string;
    // Who owns the action, for whose action the modal's file fields upload; without it they upload nothing.
    uploads?: UploadOwner;
    options: RunOptions;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    // `null` leaves the return to UI SDK when neither the trigger nor its menu is left.
    finalFocus: () => HTMLElement | null;
    onClosed: () => void;
    // A footer action's: the validated input of the modal that it opened from, which its own modal's fill reads.
    parentInput?: FormValues;
    // A footer action's: shows the server's errors in `parentInput` in the modal that it opened from.
    onInvalid?: (errors: Record<string, string>) => void;
};

// What either modal draws, with what it shows of its record.
export type ModalProps = ActionModalProps & { loaded: LoadedModal };

// The run went through: the modal closes, and the page does what the run's options ask of it next.
export function succeeded({ options, onOpenChange }: Pick<ActionModalProps, 'options' | 'onOpenChange'>) {
    onOpenChange(false);
    options.onSuccess?.();
}
