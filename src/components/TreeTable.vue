<template>
  <div class="tree-table-wrap">
    <ag-grid-vue
      class="ag-theme-alpine"
      :rowData="rowData"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :treeData="true"
      :getDataPath="getDataPath"
      :autoGroupColumnDef="autoGroupColumnDef"
      :groupDefaultExpanded="-1"
      :animateRows="true"
      domLayout="autoHeight"
    />
  </div>
</template>

<script setup lang="ts">
import { AgGridVue } from 'ag-grid-vue3'
import { ModuleRegistry, ClientSideRowModelModule } from 'ag-grid-community'
import { TreeDataModule } from 'ag-grid-enterprise'
import type { ColDef, ValueGetterParams } from 'ag-grid-community'
import ActionCell from './ActionCell.vue'

ModuleRegistry.registerModules([ClientSideRowModelModule, TreeDataModule])

export interface RowData {
  path: string[]
  id: string | number
  category: 'Группа' | 'Элемент'
  [key: string]: unknown
}

interface Props {
  rowData: RowData[]
  onEditRow: (id: string | number) => void
  onDeleteRow: (id: string | number) => void
}

const props = defineProps<Props>()

const getDataPath = (data: RowData): string[] => data.path

const autoGroupColumnDef: ColDef = {
  headerName: 'Название',
  minWidth: 240,
  flex: 1,
  cellRendererParams: { suppressCount: true },
  valueGetter: (p: ValueGetterParams) => (p.data as RowData | undefined)?.label as string | undefined,
}

const columnDefs: ColDef[] = [
  {
    headerName: '№ п/п',
    valueGetter: 'node.rowIndex + 1',
    width: 90,
    sortable: false,
    filter: false,
  },
  {
    headerName: 'ID',
    field: 'id',
    width: 140,
    valueFormatter: (p) => String(p.value ?? ''),
  },
  {
    headerName: 'Категория',
    field: 'category',
    width: 120,
  },
  {
    headerName: 'Действия',
    width: 110,
    sortable: false,
    filter: false,
    cellRenderer: ActionCell,
    cellRendererParams: {
      onEditRow: (id: string | number) => props.onEditRow(id),
      onDeleteRow: (id: string | number) => props.onDeleteRow(id),
    },
  },
]

const defaultColDef: ColDef = {
  sortable: true,
  filter: true,
  resizable: true,
}
</script>

<style scoped>
.tree-table-wrap {
  width: 100%;
}

.ag-theme-alpine {
  width: 100%;
}
</style>
