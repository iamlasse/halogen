<script setup lang="ts">
import TableCell from '@/components/ui/table/table-cell.vue';
import TableRow from '@/components/ui/table/table-row.vue';
import { GroupTitle, type GroupProps } from '@/components/table/group-title';

// A list's group of rows, headed by its title across every column.
defineProps<GroupProps & { columns: number }>();
</script>

<template>
    <TableRow data-group-row="" class="bg-inset hover:bg-inset">
        <TableCell :colspan="columns" class="py-1">
            <GroupTitle v-bind="{ title, collapsible, collapsed, onToggle }" />
        </TableCell>
    </TableRow>
</template>
