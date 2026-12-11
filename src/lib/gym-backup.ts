import type { IDBPDatabase, IDBPTransaction } from 'idb'

export interface BackupEntry {
  key: string
  value: unknown
}

export interface BackupSnapshot {
  formatVersion: 1
  schemaVersion: 1
  sourceName: string
  stores: {
    'workout-days': BackupEntry[]
    'workout-logs': BackupEntry[]
  }
}

const storeNames = ['workout-days', 'workout-logs']
const syntheticPrefix = 'gt-data-01-'

function invalid(message: string): never {
  throw new Error(`Invalid backup: ${message}`)
}

function record(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) invalid('expected an object')
  const prototype: unknown = Object.getPrototypeOf(value)
  if (prototype !== Object.prototype && prototype !== null) invalid('expected a plain object')
  return value as Record<string, unknown>
}

function array(value: unknown): unknown[] {
  if (!Array.isArray(value)) invalid('expected an array')
  return value
}

function hasOwn(value: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key)
}

function exactKeys(value: Record<string, unknown>, keys: string[]): void {
  const actual = Object.keys(value)
  if (actual.length !== keys.length || keys.some(key => !hasOwn(value, key))) invalid('unexpected object fields')
}

function defineData(target: object, key: string, value: unknown): void {
  Object.defineProperty(target, key, { value, enumerable: true, configurable: true, writable: true })
}

// Read descriptors rather than properties: unsupported getters must never run.
function copySupported(value: unknown, ancestors = new Set<object>()): unknown {
  if (value === undefined || value === null || typeof value === 'string' || typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) invalid('non-finite number')
    return value
  }
  if (typeof value !== 'object') invalid('unsupported value type')
  if (ancestors.has(value)) invalid('cyclic data')
  ancestors.add(value)
  try {
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) invalid('expected a plain array')
      const keys = Reflect.ownKeys(value)
      if (keys.length !== value.length + 1) invalid('sparse or extended array')
      const result: unknown[] = []
      for (let index = 0; index < value.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(value, String(index))
        if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) invalid('unsupported array property')
        result.push(copySupported(descriptor.value, ancestors))
      }
      return result
    }
    record(value)
    const result: Record<string, unknown> = {}
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== 'string') invalid('symbol property')
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) invalid('unsupported object property')
      defineData(result, key, copySupported(descriptor.value, ancestors))
    }
    return result
  } finally {
    ancestors.delete(value)
  }
}

function requireFields(value: Record<string, unknown>, fields: string[], type: 'string' | 'number'): void {
  for (const field of fields) {
    if (!hasOwn(value, field) || typeof value[field] !== type) invalid(`invalid required ${field}`)
  }
}

function optionalField(value: Record<string, unknown>, field: string, type: 'string' | 'number' | 'boolean'): void {
  if (hasOwn(value, field) && value[field] !== undefined && typeof value[field] !== type) invalid(`invalid optional ${field}`)
}

function validateDays(value: unknown): void {
  for (const item of array(value)) {
    const day = record(item)
    requireFields(day, ['id', 'name', 'muscleGroups'], 'string')
    requireFields(day, ['dayNumber'], 'number')
    for (const item of array(day.warmup)) requireFields(record(item), ['description'], 'string')
    for (const item of array(day.exercises)) {
      const exercise = record(item)
      requireFields(exercise, ['id', 'name', 'reps'], 'string')
      requireFields(exercise, ['sets'], 'number')
      optionalField(exercise, 'isTimeBased', 'boolean')
    }
  }
}

function validateLog(value: unknown, key: string): void {
  const log = record(value)
  requireFields(log, ['id', 'date', 'dayId', 'dayName'], 'string')
  requireFields(log, ['dayNumber'], 'number')
  if (log.id !== key) invalid('log key does not match id')
  for (const item of array(log.exercises)) {
    const exercise = record(item)
    requireFields(exercise, ['exerciseId', 'exerciseName'], 'string')
    for (const item of array(exercise.sets)) {
      const set = record(item)
      requireFields(set, ['setNumber'], 'number')
      for (const field of ['weight', 'reps', 'rir']) optionalField(set, field, 'number')
      optionalField(set, 'duration', 'string')
      if (set.weightUnit !== undefined && set.weightUnit !== 'kg' && set.weightUnit !== 'lbs') invalid('invalid weight unit')
    }
  }
}

function authorizedSyntheticName(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(syntheticPrefix)
}

// The returned snapshot owns its data; later caller mutations cannot alter a restore.
function validateSnapshot(input: unknown): BackupSnapshot {
  const snapshot = record(copySupported(input))
  exactKeys(snapshot, ['formatVersion', 'schemaVersion', 'sourceName', 'stores'])
  if (snapshot.formatVersion !== 1 || snapshot.schemaVersion !== 1) invalid('unsupported version')
  if (!authorizedSyntheticName(snapshot.sourceName)) invalid('unauthorized source name')
  const stores = record(snapshot.stores)
  exactKeys(stores, storeNames)
  const validated: BackupSnapshot['stores'] = { 'workout-days': [], 'workout-logs': [] }
  for (const name of ['workout-days', 'workout-logs'] as const) {
    const seen = new Set<string>()
    for (const item of array(stores[name])) {
      const entry = record(item)
      exactKeys(entry, ['key', 'value'])
      if (typeof entry.key !== 'string' || !entry.key || seen.has(entry.key)) invalid('invalid or duplicate store key')
      seen.add(entry.key)
      if (name === 'workout-days') {
        if (entry.key !== 'days') invalid('invalid days key')
        validateDays(entry.value)
      } else validateLog(entry.value, entry.key)
      validated[name].push({ key: entry.key, value: entry.value })
    }
  }
  return { formatVersion: 1, schemaVersion: 1, sourceName: snapshot.sourceName, stores: validated }
}

function encodeValue(value: unknown): unknown[] {
  if (value === undefined) return ['undefined']
  if (value === null) return ['null']
  if (typeof value === 'boolean') return ['boolean', value]
  if (typeof value === 'string') return ['string', value]
  if (typeof value === 'number') return Object.is(value, -0) ? ['negative-zero'] : ['number', value]
  if (Array.isArray(value)) return ['array', value.map(encodeValue)]
  return ['object', Object.entries(record(value)).map(([key, item]) => [key, encodeValue(item)])]
}

function decodeValue(input: unknown): unknown {
  const node = array(input)
  const tag: unknown = node[0]
  if (tag === 'undefined' || tag === 'null' || tag === 'negative-zero') {
    if (node.length !== 1) invalid('invalid tag arity')
    return tag === 'undefined' ? undefined : tag === 'null' ? null : -0
  }
  if (node.length !== 2) invalid('invalid tag arity')
  const value: unknown = node[1]
  if (tag === 'boolean' && typeof value === 'boolean') return value
  if (tag === 'string' && typeof value === 'string') return value
  if (tag === 'number' && typeof value === 'number' && Number.isFinite(value) && !Object.is(value, -0)) return value
  if (tag === 'array') return array(value).map(decodeValue)
  if (tag === 'object') {
    const result: Record<string, unknown> = {}
    for (const item of array(value)) {
      const pair = array(item)
      const key: unknown = pair[0]
      if (pair.length !== 2 || typeof key !== 'string' || hasOwn(result, key)) invalid('invalid or duplicate object key')
      defineData(result, key, decodeValue(pair[1]))
    }
    return result
  }
  return invalid('unknown tag or primitive type')
}

export function encodeBackup(input: unknown): string {
  const snapshot = validateSnapshot(input)
  return JSON.stringify({ ...snapshot, stores: {
    'workout-days': snapshot.stores['workout-days'].map(entry => ({ key: entry.key, value: encodeValue(entry.value) })),
    'workout-logs': snapshot.stores['workout-logs'].map(entry => ({ key: entry.key, value: encodeValue(entry.value) })),
  } })
}

export function decodeBackup(text: string): BackupSnapshot {
  if (typeof text !== 'string') invalid('expected file text')
  const parsed: unknown = JSON.parse(text)
  const wire = record(parsed)
  exactKeys(wire, ['formatVersion', 'schemaVersion', 'sourceName', 'stores'])
  const stores = record(wire.stores)
  exactKeys(stores, storeNames)
  const decoded: Record<string, unknown> = {}
  for (const name of storeNames) {
    decoded[name] = array(stores[name]).map(item => {
      const entry = record(item)
      exactKeys(entry, ['key', 'value'])
      return { key: entry.key, value: decodeValue(entry.value) }
    })
  }
  return validateSnapshot({ ...wire, stores: decoded })
}

function validateConnection(db: IDBPDatabase, authorizedName: string): void {
  if (!authorizedSyntheticName(authorizedName) || authorizedName !== db.name) invalid('unauthorized database connection')
  if (db.version !== 1 || db.objectStoreNames.length !== 2 || storeNames.some(name => !db.objectStoreNames.contains(name))) invalid('incompatible database schema')
}

function validateStores(tx: IDBPTransaction<unknown, string[], 'readonly' | 'readwrite'>): void {
  for (const name of storeNames) {
    const store = tx.objectStore(name)
    if (store.autoIncrement || store.indexNames.length || store.keyPath !== (name === 'workout-days' ? null : 'id')) invalid('incompatible store schema')
  }
}

function observeSettlement(tx: IDBPTransaction<unknown, string[], 'readonly' | 'readwrite'>): Promise<void> {
  return new Promise(resolve => {
    const finish = () => {
      tx.removeEventListener('complete', finish)
      tx.removeEventListener('abort', finish)
      resolve()
    }
    tx.addEventListener('complete', finish)
    tx.addEventListener('abort', finish)
  })
}

async function abortAndSettle(tx: IDBPTransaction<unknown, string[], 'readonly' | 'readwrite'>, settled: Promise<void>): Promise<void> {
  try { tx.abort() } catch { /* The transaction may already be aborted or complete. */ }
  await tx.done.catch(() => undefined)
  // idb may reject done on a bubbling request error before the terminal abort.
  await settled
}

export async function captureBackup(db: IDBPDatabase, authorizedName: string): Promise<BackupSnapshot> {
  validateConnection(db, authorizedName)
  const tx = db.transaction(storeNames, 'readonly')
  const settled = observeSettlement(tx)
  // Attach the rejection handler before awaiting requests to avoid unhandled aborts.
  void tx.done.catch(() => undefined)
  try {
    validateStores(tx)
    const [dayKeys, days, logKeys, logs] = await Promise.all([
      tx.objectStore('workout-days').getAllKeys(), tx.objectStore('workout-days').getAll(),
      tx.objectStore('workout-logs').getAllKeys(), tx.objectStore('workout-logs').getAll(),
    ])
    const snapshot = validateSnapshot({ formatVersion: 1, schemaVersion: 1, sourceName: db.name, stores: {
      'workout-days': dayKeys.map((key, index) => ({ key, value: days[index] })),
      'workout-logs': logKeys.map((key, index) => ({ key, value: logs[index] })),
    } })
    await tx.done
    await settled
    return snapshot
  } catch (error) {
    await abortAndSettle(tx, settled)
    throw error
  }
}

export async function restoreBackup(db: IDBPDatabase, input: unknown, authorizedName: string): Promise<void> {
  const snapshot = validateSnapshot(input)
  validateConnection(db, authorizedName)
  if (snapshot.sourceName === db.name) invalid('source cannot be the destination')
  const tx = db.transaction(storeNames, 'readwrite')
  const settled = observeSettlement(tx)
  void tx.done.catch(() => undefined)
  try {
    validateStores(tx)
    const counts = await Promise.all(storeNames.map(name => tx.objectStore(name).count()))
    if (counts.some(count => count !== 0)) invalid('destination must be empty')
    for (const entry of snapshot.stores['workout-days']) await tx.objectStore('workout-days').add(entry.value, entry.key)
    for (const entry of snapshot.stores['workout-logs']) await tx.objectStore('workout-logs').add(entry.value)
    await tx.done
    await settled
  } catch (error) {
    await abortAndSettle(tx, settled)
    throw error
  }
}
