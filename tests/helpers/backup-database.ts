import { openDB, type IDBPDatabase } from 'idb'
import type { BackupSnapshot } from '../fixtures/backup'

export interface SyntheticSchemaOptions {
  version?: number
  missingLogs?: boolean
  daysKeyPath?: string
  logsKeyPath?: string
  autoIncrement?: boolean
  extraStore?: boolean
  index?: boolean
}

export function assertSyntheticName(name: string): void {
  if (!name.startsWith('gt-data-01-')) throw new Error('Only task-owned synthetic databases are allowed')
}

export async function openSyntheticDatabase(name: string, options: SyntheticSchemaOptions = {}): Promise<IDBPDatabase> {
  assertSyntheticName(name)
  return openDB(name, options.version ?? 1, {
    upgrade(db) {
      const days = db.createObjectStore('workout-days', {
        keyPath: options.daysKeyPath ?? null,
        autoIncrement: options.autoIncrement ?? false,
      })
      if (options.index) days.createIndex('synthetic-index', 'id')
      if (!options.missingLogs) db.createObjectStore('workout-logs', { keyPath: options.logsKeyPath ?? 'id' })
      if (options.extraStore) db.createObjectStore('synthetic-extra-store')
    },
  })
}

export async function seedSyntheticDatabase(db: IDBPDatabase, snapshot: BackupSnapshot): Promise<void> {
  assertSyntheticName(db.name)
  const tx = db.transaction(['workout-days', 'workout-logs'], 'readwrite')
  for (const entry of snapshot.stores['workout-days']) await tx.objectStore('workout-days').add(entry.value, entry.key)
  for (const entry of snapshot.stores['workout-logs']) await tx.objectStore('workout-logs').add(entry.value)
  await tx.done
}

export async function readRawDatabase(db: IDBPDatabase): Promise<BackupSnapshot['stores']> {
  assertSyntheticName(db.name)
  const tx = db.transaction(['workout-days', 'workout-logs'], 'readonly')
  async function entries(storeName: string) {
    const store = tx.objectStore(storeName)
    const [keys, values] = await Promise.all([store.getAllKeys(), store.getAll()])
    return keys.map((key, index) => {
      if (typeof key !== 'string') throw new Error('Synthetic oracle expected string keys')
      return { key, value: values[index] as unknown }
    })
  }
  const [days, logs] = await Promise.all([entries('workout-days'), entries('workout-logs')])
  await tx.done
  return { 'workout-days': days, 'workout-logs': logs }
}

export async function interruptSyntheticMigration(name: string): Promise<{ upgradeStarted: boolean; aborted: boolean }> {
  assertSyntheticName(name)
  let upgradeStarted = false
  let transactionOutcome: Promise<unknown> | undefined
  function isAbortError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  }
  try {
    const db = await openDB(name, 2, {
      upgrade(db, _oldVersion, _newVersion, tx) {
        upgradeStarted = true
        // Observe the deliberately rejected upgrade promise before aborting it.
        transactionOutcome = tx.done.then(() => undefined, error => error)
        db.createObjectStore('synthetic-migration-must-rollback')
        tx.abort()
      },
    })
    db.close()
    throw new Error('Synthetic migration unexpectedly committed')
  } catch (error) {
    // DOMException can belong to a different realm than the test's Error class.
    if (!isAbortError(error)) throw error
    const transactionError = await transactionOutcome
    if (!upgradeStarted || !isAbortError(transactionError)) {
      throw transactionError ?? new Error('Synthetic upgrade did not confirm a transaction abort')
    }
    return { upgradeStarted, aborted: true }
  }
}
