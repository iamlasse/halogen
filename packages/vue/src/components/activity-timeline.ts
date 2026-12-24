import type { ActivityEntry } from '@halogenhq/core';
import type { Translator } from '@halogenhq/core';

// The actor of an entry, with the client that acted as them: "Minh Nguyen via Claude".
export function actorName(entry: ActivityEntry, t: Translator): string {
    const name = entry.actor?.name ?? t('activity.system');
    switch (entry.origin?.kind) {
        case 'mcp':
            return entry.origin.client ? t('activity.via', { name, client: entry.origin.client }) : name;
        case 'api':
            return t('activity.via_api', { name });
        case 'assistant':
            return t('activity.via_assistant', { name });
        default:
            return name;
    }
}

// The entry's label, with a bulk run's record count.
export function activityLabel(entry: ActivityEntry, t: Translator): string {
    return entry.batchSize == null ? entry.label : t('activity.batch', { label: entry.label, count: entry.batchSize });
}
