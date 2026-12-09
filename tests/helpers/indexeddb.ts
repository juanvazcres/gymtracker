import {
  IDBCursor,
  IDBCursorWithValue,
  IDBDatabase,
  IDBFactory,
  IDBIndex,
  IDBKeyRange,
  IDBObjectStore,
  IDBOpenDBRequest,
  IDBRequest,
  IDBTransaction,
  IDBVersionChangeEvent,
} from 'fake-indexeddb'
import { vi } from 'vitest'

class TestIDBFactory extends IDBFactory {
  private readonly connections = new Set<IDBDatabase>()

  override open(name: string, version?: number): IDBOpenDBRequest {
    const request = super.open(name, version)
    request.addEventListener('success', () => {
      this.connections.add(request.result)
    })
    return request
  }

  closeConnections(): void {
    for (const connection of this.connections) {
      connection.close()
    }
    this.connections.clear()
  }
}

export function installTestIndexedDB(): () => void {
  const factory = new TestIDBFactory()
  const globals = {
    indexedDB: factory,
    IDBCursor,
    IDBCursorWithValue,
    IDBDatabase,
    IDBFactory,
    IDBIndex,
    IDBKeyRange,
    IDBObjectStore,
    IDBOpenDBRequest,
    IDBRequest,
    IDBTransaction,
    IDBVersionChangeEvent,
  }

  for (const [name, value] of Object.entries(globals)) {
    vi.stubGlobal(name, value)
  }

  return () => factory.closeConnections()
}
