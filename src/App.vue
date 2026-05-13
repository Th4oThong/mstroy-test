<template>
  <main class="app">
    <section class="controls">
      <input
        v-model="addForm.label"
        class="ctrl-input"
        placeholder="Название"
      />
      <input
        v-model="addForm.parent"
        class="ctrl-input ctrl-input--sm"
        placeholder="Parent ID"
      />
      <button class="btn-primary" :disabled="!addForm.label.trim()" @click="submitAdd">
        + Добавить
      </button>
      <span v-if="addError" class="ctrl-error">{{ addError }}</span>
    </section>

    <TreeTable :rowData="rowData" :onEditRow="openEdit" :onDeleteRow="deleteItem" />

    <div v-if="editItem" class="modal-backdrop" @click.self="closeEdit">
      <div class="modal">
        <h2>Редактировать элемент</h2>
        <label>
          Название
          <input v-model="editItem.label" />
        </label>
        <label>
          Parent ID
          <input v-model="editItem.parent" />
        </label>
        <div class="modal-actions">
          <button class="btn-primary" @click="saveEdit">Сохранить</button>
          <button @click="closeEdit">Отмена</button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { shallowRef, reactive, computed } from 'vue'
import { TreeStore } from './tree-store/TreeStore'
import TreeTable from './components/TreeTable.vue'
import type { RowData } from './components/TreeTable.vue'
import type { TreeItem, ItemId } from './tree-store/types'

interface AppItem extends TreeItem {
  label: string
}

const initialItems: AppItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]

const store = new TreeStore<AppItem>(initialItems)

const items = shallowRef<AppItem[]>([...store.getAll()])

function sync(): void {
  items.value = [...store.getAll()]
}

const rowData = computed<RowData[]>(() => {
  const all = items.value

  const childrenOf = new Map<ItemId | null, AppItem[]>()
  for (const item of all) {
    const list = childrenOf.get(item.parent)
    if (list) list.push(item)
    else childrenOf.set(item.parent, [item])
  }

  const pathMap = new Map<ItemId, string[]>()
  const queue: AppItem[] = []
  for (const item of all) {
    if (item.parent === null) {
      pathMap.set(item.id, [String(item.id)])
      queue.push(item)
    }
  }
  for (const node of queue) {
    const children = childrenOf.get(node.id)
    if (children) {
      const parentPath = pathMap.get(node.id)!
      for (const child of children) {
        pathMap.set(child.id, [...parentPath, String(child.id)])
        queue.push(child)
      }
    }
  }

  const hasChildren = new Set<ItemId>()
  for (const item of all) {
    if (item.parent !== null) hasChildren.add(item.parent)
  }

  return all.map((item) => ({
    ...(item as unknown as Record<string, unknown>),
    id: item.id,
    parent: item.parent,
    label: item.label,
    path: pathMap.get(item.id) ?? [String(item.id)],
    category: (hasChildren.has(item.id) ? 'Группа' : 'Элемент') as 'Группа' | 'Элемент',
  }))
})

let nextId = 100

interface AddForm {
  label: string
  parent: string
}

const addForm = reactive<AddForm>({ label: '', parent: '' })
const addError = shallowRef<string>('')

function submitAdd(): void {
  const label = addForm.label.trim()
  if (!label) return

  const rawParent = addForm.parent.trim()
  let parent: ItemId | null = null

  if (rawParent !== '') {
    const asNum = Number(rawParent)
    parent = Number.isNaN(asNum) ? rawParent : asNum
    if (!store.getItem(parent)) {
      addError.value = `Родитель с ID "${rawParent}" не найден`
      return
    }
  }

  store.addItem({ id: nextId, parent, label })
  nextId++
  addForm.label = ''
  addForm.parent = ''
  addError.value = ''
  sync()
}

function deleteItem(id: ItemId): void {
  store.removeItem(id)
  sync()
}

interface EditState {
  id: ItemId
  label: string
  parent: string
}

const editItem = shallowRef<EditState | null>(null)

function openEdit(id: ItemId): void {
  const item = store.getItem(id)
  if (!item) return
  editItem.value = {
    id: item.id,
    label: item.label,
    parent: item.parent === null ? '' : String(item.parent),
  }
}

function closeEdit(): void {
  editItem.value = null
}

function saveEdit(): void {
  const state = editItem.value
  if (!state) return

  const original = store.getItem(state.id)
  if (!original) return

  let newParent: ItemId | null = null
  if (state.parent.trim() !== '') {
    const asNum = Number(state.parent)
    newParent = Number.isNaN(asNum) ? state.parent.trim() : asNum
  }

  store.updateItem({ ...original, label: state.label, parent: newParent })
  editItem.value = null
  sync()
}
</script>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f5f5f5;
  color: #1a1a1a;
}

.app {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px;
}

h1 {
  margin: 0 0 16px;
  font-size: 1.4rem;
}

.controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.ctrl-input {
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #1a1a1a;
  width: 200px;
}

.ctrl-input--sm {
  width: 180px;
}

.ctrl-input:focus {
  outline: none;
  border-color: #4285f4;
}

.ctrl-error {
  font-size: 0.82rem;
  color: #c62828;
}

.controls button {
  padding: 7px 16px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 0.9rem;
}

.controls button:hover:not(:disabled) {
  background: #e8e8e8;
}

.controls button:disabled {
  opacity: 0.45;
  cursor: default;
}

/* Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: #fff;
  border-radius: 8px;
  padding: 28px 32px;
  width: 360px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal h2 {
  margin: 0;
  font-size: 1.1rem;
}

.modal label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.85rem;
  color: #555;
}

.modal input {
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.95rem;
  color: #1a1a1a;
}

.modal input:focus {
  outline: none;
  border-color: #4285f4;
}

.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 4px;
}

.modal-actions button {
  padding: 7px 18px;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  background: #fff;
}

.modal-actions button:hover {
  background: #f0f0f0;
}

.btn-primary {
  background: #1a73e8 !important;
  color: #fff !important;
  border-color: #1a73e8 !important;
}

.btn-primary:hover {
  background: #1558b0 !important;
}
</style>
