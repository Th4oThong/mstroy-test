import { describe, it, expect, beforeEach } from 'vitest'
import { TreeStore } from '@/tree-store/TreeStore'
import type { TreeItem } from '@/tree-store/types'

interface Item extends TreeItem {
  label: string
}

const makeItems = (): Item[] => [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]

let store: TreeStore<Item>

beforeEach(() => {
  store = new TreeStore(makeItems())
})

describe('getAll', () => {
  it('returns all items in original order', () => {
    const all = store.getAll()
    expect(all).toHaveLength(8)
    expect(all[0]?.id).toBe(1)
    expect(all[7]?.id).toBe(8)
  })
})

describe('getItem', () => {
  it('returns item by numeric id', () => {
    expect(store.getItem(1)?.label).toBe('Айтем 1')
  })

  it('returns item by string id', () => {
    expect(store.getItem('91064cee')?.label).toBe('Айтем 2')
  })

  it('returns undefined for missing id', () => {
    expect(store.getItem(999)).toBeUndefined()
  })
})

describe('getChildren', () => {
  it('returns direct children of root item', () => {
    const children = store.getChildren(1)
    expect(children.map((c) => c.id)).toEqual(['91064cee', 3])
  })

  it('returns direct children of string-id node', () => {
    const children = store.getChildren('91064cee')
    expect(children.map((c) => c.id)).toEqual([4, 5, 6])
  })

  it('returns empty array for leaf node', () => {
    expect(store.getChildren(7)).toEqual([])
  })

  it('returns empty array for unknown id', () => {
    expect(store.getChildren(999)).toEqual([])
  })
})

describe('getAllChildren', () => {
  it('returns all descendants BFS-ordered', () => {
    const ids = store.getAllChildren(1).map((c) => c.id)
    expect(ids).toEqual(['91064cee', 3, 4, 5, 6, 7, 8])
  })

  it('returns subtree for intermediate node', () => {
    const ids = store.getAllChildren('91064cee').map((c) => c.id)
    expect(ids).toEqual([4, 5, 6, 7, 8])
  })

  it('returns empty for leaf node', () => {
    expect(store.getAllChildren(7)).toEqual([])
  })
})

describe('getAllParents', () => {
  it('returns path from node to root (inclusive)', () => {
    const ids = store.getAllParents(7).map((p) => p.id)
    expect(ids).toEqual([7, 4, '91064cee', 1])
  })

  it('returns only self for root', () => {
    const ids = store.getAllParents(1).map((p) => p.id)
    expect(ids).toEqual([1])
  })

  it('returns path for direct child of root', () => {
    const ids = store.getAllParents(3).map((p) => p.id)
    expect(ids).toEqual([3, 1])
  })
})

describe('addItem', () => {
  it('adds item and makes it retrievable', () => {
    store.addItem({ id: 9, parent: 3, label: 'Айтем 9' })
    expect(store.getItem(9)?.label).toBe('Айтем 9')
    expect(store.getAll()).toHaveLength(9)
  })

  it('new item appears in parent children list', () => {
    store.addItem({ id: 9, parent: 3, label: 'Айтем 9' })
    expect(store.getChildren(3).map((c) => c.id)).toContain(9)
  })

  it('throws when adding duplicate id', () => {
    expect(() => store.addItem({ id: 1, parent: null, label: 'Дубль' })).toThrow()
  })
})

describe('removeItem', () => {
  it('removes item and all descendants', () => {
    store.removeItem('91064cee')
    expect(store.getAll()).toHaveLength(2)
    expect(store.getItem('91064cee')).toBeUndefined()
    expect(store.getItem(4)).toBeUndefined()
    expect(store.getItem(7)).toBeUndefined()
  })

  it('removes from parent children list', () => {
    store.removeItem(3)
    expect(store.getChildren(1).map((c) => c.id)).toEqual(['91064cee'])
  })

  it('removing leaf node keeps parent intact', () => {
    store.removeItem(7)
    expect(store.getChildren(4).map((c) => c.id)).toEqual([8])
  })
})

describe('updateItem', () => {
  it('updates arbitrary field', () => {
    store.updateItem({ id: 3, parent: 1, label: 'Обновлённый 3' })
    expect(store.getItem(3)?.label).toBe('Обновлённый 3')
  })

  it('moves item to new parent', () => {
    store.updateItem({ id: 3, parent: '91064cee', label: 'Айтем 3' })
    expect(store.getChildren(1).map((c) => c.id)).not.toContain(3)
    expect(store.getChildren('91064cee').map((c) => c.id)).toContain(3)
  })

  it('throws when updating non-existent item', () => {
    expect(() => store.updateItem({ id: 999, parent: null, label: 'X' })).toThrow()
  })

  it('updated item is reflected in getAll', () => {
    store.updateItem({ id: 3, parent: 1, label: 'Новый лейбл' })
    const found = store.getAll().find((i) => i.id === 3)
    expect(found?.label).toBe('Новый лейбл')
  })
})