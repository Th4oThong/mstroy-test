import type { ItemId, TreeItem } from './types'

export class TreeStore<T extends TreeItem = TreeItem> {
  private items: T[]
  private byId: Map<ItemId, T>
  private childrenMap: Map<ItemId | null, T[]>

  constructor(items: T[]) {
    this.items = items
    this.byId = new Map()
    this.childrenMap = new Map()

    for (const item of items) {
      this.byId.set(item.id, item)

      const siblings = this.childrenMap.get(item.parent)
      if (siblings) {
        siblings.push(item)
      } else {
        this.childrenMap.set(item.parent, [item])
      }
    }
  }

  getAll(): T[] {
    return this.items
  }

  getItem(id: ItemId): T | undefined {
    return this.byId.get(id)
  }

  getChildren(id: ItemId): T[] {
    return this.childrenMap.get(id) ?? []
  }

  getAllChildren(id: ItemId): T[] {
    const result: T[] = []
    const direct = this.childrenMap.get(id)
    if (!direct) return result

    for (const child of direct) result.push(child)

    for (const node of result) {
      const children = this.childrenMap.get(node.id)
      if (children) for (const child of children) result.push(child)
    }

    return result
  }

  getAllParents(id: ItemId): T[] {
    const result: T[] = []
    let current = this.byId.get(id)

    while (current !== undefined) {
      result.push(current)
      if (current.parent === null) break
      current = this.byId.get(current.parent)
    }

    return result
  }

  addItem(item: T): void {
    if (this.byId.has(item.id)) {
      throw new Error(`Item with id "${item.id}" already exists`)
    }

    this.items.push(item)
    this.byId.set(item.id, item)

    const siblings = this.childrenMap.get(item.parent)
    if (siblings) {
      siblings.push(item)
    } else {
      this.childrenMap.set(item.parent, [item])
    }
  }

  removeItem(id: ItemId): void {
    const root = this.byId.get(id)
    if (!root) return

    const siblings = this.childrenMap.get(root.parent)
    if (siblings) {
      const idx = siblings.indexOf(root)
      if (idx !== -1) siblings.splice(idx, 1)
      if (siblings.length === 0) this.childrenMap.delete(root.parent)
    }

    const queue: T[] = [root]
    for (const node of queue) {
      this.byId.delete(node.id)
      const children = this.childrenMap.get(node.id)
      this.childrenMap.delete(node.id)
      if (children) for (const child of children) queue.push(child)
    }

    this.items = this.items.filter(item => this.byId.has(item.id))
  }

  updateItem(updated: T): void {
    const existing = this.byId.get(updated.id)
    if (!existing) {
      throw new Error(`Item with id "${updated.id}" not found`)
    }

    if (existing.parent !== updated.parent) {
      const oldSiblings = this.childrenMap.get(existing.parent)
      if (oldSiblings) {
        const idx = oldSiblings.indexOf(existing)
        if (idx !== -1) oldSiblings.splice(idx, 1)
        if (oldSiblings.length === 0) this.childrenMap.delete(existing.parent)
      }

      const newSiblings = this.childrenMap.get(updated.parent)
      if (newSiblings) {
        newSiblings.push(updated)
      } else {
        this.childrenMap.set(updated.parent, [updated])
      }
    } else {
      const siblings = this.childrenMap.get(existing.parent)
      if (siblings) {
        const idx = siblings.indexOf(existing)
        if (idx !== -1) siblings[idx] = updated
      }
    }

    this.byId.set(updated.id, updated)
    const itemIdx = this.items.indexOf(existing)
    if (itemIdx !== -1) this.items[itemIdx] = updated
  }
}
