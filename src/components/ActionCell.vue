<template>
  <div class="action-cell">
    <button class="btn-icon btn-edit" title="Редактировать" @click="onEdit">✏</button>
    <button class="btn-icon btn-delete" title="Удалить" @click="onDelete">✕</button>
  </div>
</template>

<script setup lang="ts">
import type { ICellRendererParams } from 'ag-grid-community'

interface ActionParams extends ICellRendererParams {
  onEditRow: (id: string | number) => void
  onDeleteRow: (id: string | number) => void
}

const props = defineProps<{ params: ActionParams }>()

function onEdit(): void {
  props.params.onEditRow(props.params.data.id as string | number)
}

function onDelete(): void {
  props.params.onDeleteRow(props.params.data.id as string | number)
}
</script>

<style scoped>
.action-cell {
  display: flex;
  gap: 6px;
  align-items: center;
  height: 100%;
}

.btn-icon {
  border: 1px solid #d0d0d0;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  padding: 2px 7px;
  line-height: 1;
}

.btn-edit:hover {
  background: #e8f0fe;
  border-color: #4285f4;
  color: #1a73e8;
}

.btn-delete:hover {
  background: #fce8e6;
  border-color: #ea4335;
  color: #c5221f;
}
</style>
