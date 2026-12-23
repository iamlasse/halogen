<script setup lang="ts">
import { registerCatalog, type TableLayout } from '@halogenhq/core';
import { ref } from 'vue';
import english from '@halogenhq/core/lang/en.json';
import views from './views.json';
import '@/css/app.css';
import ListSearch from '@/components/tables/list-search.vue';
import SavedViewsMenu from '@/components/tables/saved-views-menu.vue';
import { useTranslator } from '@/lib/i18n';

// The fixture: the panel's messages and the saved views that the menu shows, in their states on the wire
// (`views.json`). The frozen conformance scenes and the docs' frame join when their machinery ports.
const catalogUrl = '/admin/lang/en.js';
registerCatalog(catalogUrl, english);

const layout: TableLayout = {
    density: 'compact',
    columnOrder: [],
    pinned: [],
    columnVisibility: {},
    columnSizing: {},
};

const search = ref('');
const t = useTranslator();
</script>

<template>
    <div data-halogen-scene="" class="flex min-h-control min-w-0 items-center gap-2">
        <SavedViewsMenu
            :views="views"
            :shown="undefined"
            url="/admin/posts?filter[status]=published"
            base="/admin/posts"
            :layout="layout"
        />
        <ListSearch
            :value="search"
            :placeholder="t('table.search')"
            has-shortcut
            @update:value="(value) => (search = value)"
            @clear="search = ''"
        />
        <span class="text-sm text-muted-foreground" data-halogen-results>{{
            t('controls.results', { count: 12 })
        }}</span>
    </div>
</template>
