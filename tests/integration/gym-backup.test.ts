import { describe, expect, it, vi } from 'vitest'
import { unwrap } from 'idb'
import * as gymStore from '@/lib/gym-store'
import { createBackupSnapshot, requireBackupAPI, type BackupSnapshot } from '../fixtures/backup'
import {
  interruptSyntheticMigration, openSyntheticDatabase, readRawDatabase, seedSyntheticDatabase,
  type SyntheticSchemaOptions,
} from '../helpers/backup-database'

function snapshotWithExtra(value: unknown): BackupSnapshot {
  const snapshot = createBackupSnapshot()
  const log = snapshot.stores['workout-logs'][0].value
  if (typeof log !== 'object' || log === null) throw new Error('Invalid synthetic fixture')
  Reflect.set(log, 'additionalData', value)
  return snapshot
}

function rawWire(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    formatVersion: 1, schemaVersion: 1, sourceName: 'gt-data-01-source',
    stores: { 'workout-days': [], 'workout-logs': [] }, ...overrides,
  })
}

describe('GT-DATA-01 minimum backup and recovery', () => {
  it('captures both stores in one readonly transaction without changing values or keys', async () => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    const db = await openSyntheticDatabase(snapshot.sourceName)
    await seedSyntheticDatabase(db, snapshot)
    const expected = structuredClone(await readRawDatabase(db))
    const raw = unwrap(db)
    const calls: { stores: string[]; mode: IDBTransactionMode | undefined }[] = []
    const original = raw.transaction.bind(raw)
    const spy = vi.spyOn(raw, 'transaction').mockImplementation((names, mode, options) => {
      calls.push({ stores: typeof names === 'string' ? [names] : Array.from(names), mode })
      return original(names, mode, options)
    })
    const captured = await api.captureBackup(db, db.name)
    spy.mockRestore()
    expect(captured).toStrictEqual({ ...snapshot, stores: expected })
    expect(calls.filter(call => call.mode === 'readwrite')).toStrictEqual([])
    expect(calls.filter(call => call.stores.length === 2 && call.mode === 'readonly')).toHaveLength(1)
    expect(await readRawDatabase(db)).toStrictEqual(expected)
  })

  it.each(['absent', 'empty'] as const)('preserves %s days without materializing defaults', async mode => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    snapshot.stores['workout-days'] = mode === 'absent' ? [] : [{ key: 'days', value: [] }]
    const source = await openSyntheticDatabase(snapshot.sourceName)
    await seedSyntheticDatabase(source, snapshot)
    const expected = structuredClone(await readRawDatabase(source))
    const captured = await api.captureBackup(source, source.name)
    expect(captured.stores).toStrictEqual(expected)
    const destination = await openSyntheticDatabase('gt-data-01-empty-days-destination')
    await api.restoreBackup(destination, api.decodeBackup(api.encodeBackup(captured)), destination.name)
    expect(await readRawDatabase(destination)).toStrictEqual(expected)
    expect(await readRawDatabase(source)).toStrictEqual(expected)
  })

  it('round-trips supported values, markers, own __proto__, signed zeros, absence and historical orphans', () => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    const expected = structuredClone(snapshot)
    const text = api.encodeBackup(snapshot)
    expect(typeof text).toBe('string')
    expect(api.decodeBackup(text)).toStrictEqual(expected)
    expect(snapshot).toStrictEqual(expected)
    expect(Object.getPrototypeOf(api.decodeBackup(text))).toBe(Object.prototype)
    expect(Reflect.get(Object.prototype, 'preserved')).toBeUndefined()
  })

  it('uses fully tagged v1 nodes, including collision-free user arrays and objects', () => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    snapshot.stores['workout-days'] = []
    snapshot.stores['workout-logs'] = []
    expect(JSON.parse(api.encodeBackup(snapshot))).toStrictEqual(snapshot)
    const fullText = api.encodeBackup(createBackupSnapshot())
    expect(fullText).toContain('["undefined"]')
    expect(fullText).toContain('["negative-zero"]')
    expect(fullText).toContain('["array",')
    expect(fullText).toContain('["object",')
    expect(fullText).toContain('["number",0]')
    expect(fullText).toContain('["boolean",false]')
    expect(fullText).toContain('["null"]')
  })

  const unsupported: { label: string; make: () => unknown }[] = [
    { label: 'NaN', make: () => NaN },
    { label: 'Infinity', make: () => Infinity },
    { label: 'negative Infinity', make: () => -Infinity },
    { label: 'bigint', make: () => BigInt(1) },
    { label: 'symbol', make: () => Symbol('synthetic') },
    { label: 'function', make: () => () => undefined },
    { label: 'Date', make: () => new Date('2026-01-01') },
    { label: 'Map', make: () => new Map([['key', 'value']]) },
    { label: 'Set', make: () => new Set([1]) },
    { label: 'typed array', make: () => new Uint8Array([1]) },
    { label: 'Blob', make: () => new Blob(['synthetic']) },
    { label: 'custom instance', make: () => new (class Synthetic { value = 1 })() },
    { label: 'sparse array', make: () => new Array(2) },
    { label: 'custom array property', make: () => Object.assign([1], { extra: true }) },
    { label: 'symbol property', make: () => ({ [Symbol('synthetic')]: 1 }) },
    { label: 'non-enumerable property', make: () => Object.defineProperty({}, 'hidden', { value: 1 }) },
    { label: 'accessor', make: () => Object.defineProperty({}, 'field', { enumerable: true, get() { throw new Error('Accessor must not execute') } }) },
    { label: 'cycle', make: () => { const value: Record<string, unknown> = {}; value.self = value; return value } },
  ]
  it.each(unsupported)('rejects unsupported $label without silently altering input', ({ make }) => {
    const api = requireBackupAPI(gymStore)
    const snapshot = snapshotWithExtra(make())
    expect(() => api.encodeBackup(snapshot)).toThrow()
  })

  it.each(['encode', 'restore'] as const)('rejects custom Array subclasses during %s without getters or writes', async operation => {
    const api = requireBackupAPI(gymStore)
    class SyntheticArray extends Array<unknown> {}
    const getter = vi.fn(() => 'inherited getter must remain unexecuted')
    Object.defineProperty(SyntheticArray.prototype, 'inheritedField', { get: getter })
    const value = new SyntheticArray()
    value.push('synthetic value')
    const snapshot = snapshotWithExtra(value)
    const destination = await openSyntheticDatabase(`gt-data-01-array-subclass-${operation}`)
    const addSpy = vi.spyOn(IDBObjectStore.prototype, 'add')
    if (operation === 'encode') expect(() => api.encodeBackup(snapshot)).toThrow()
    else await expect(api.restoreBackup(destination, snapshot, destination.name)).rejects.toThrow()
    expect(getter).not.toHaveBeenCalled()
    expect(addSpy).not.toHaveBeenCalled()
    expect(await readRawDatabase(destination)).toStrictEqual({ 'workout-days': [], 'workout-logs': [] })
  })

  it('rejects accessor data without executing its getter or writing to the destination', async () => {
    const api = requireBackupAPI(gymStore)
    const getter = vi.fn(() => 'getter must remain unexecuted')
    const value = Object.defineProperty({}, 'field', { enumerable: true, get: getter })
    const snapshot = snapshotWithExtra(value)
    const destination = await openSyntheticDatabase('gt-data-01-accessor-destination')
    const addSpy = vi.spyOn(IDBObjectStore.prototype, 'add')
    expect(() => api.encodeBackup(snapshot)).toThrow()
    await expect(api.restoreBackup(destination, snapshot, destination.name)).rejects.toThrow()
    expect(getter).not.toHaveBeenCalled()
    expect(addSpy).not.toHaveBeenCalled()
    expect(await readRawDatabase(destination)).toStrictEqual({ 'workout-days': [], 'workout-logs': [] })
  })

  it.each([
    ['invalid JSON', '{'],
    ['unknown format', rawWire({ formatVersion: 2 })],
    ['unknown schema', rawWire({ schemaVersion: 2 })],
    ['unapproved source', rawWire({ sourceName: 'gym-db' })],
    ['extra envelope field', rawWire({ execute: 'throw new Error("must remain data")' })],
    ['missing store', rawWire({ stores: { 'workout-days': [] } })],
    ['unknown store', rawWire({ stores: { 'workout-days': [], 'workout-logs': [], extra: [] } })],
    ['wrong days key', rawWire({ stores: { 'workout-days': [{ key: 'wrong', value: ['array', []] }], 'workout-logs': [] } })],
    ['duplicate keys', rawWire({ stores: { 'workout-days': [{ key: 'days', value: ['array', []] }, { key: 'days', value: ['array', []] }], 'workout-logs': [] } })],
    ['unknown tag', rawWire({ stores: { 'workout-days': [{ key: 'days', value: ['executable', 'alert(1)'] }], 'workout-logs': [] } })],
    ['tag extra arity', rawWire({ stores: { 'workout-days': [{ key: 'days', value: ['array', [], 'extra'] }], 'workout-logs': [] } })],
    ['duplicate object properties', rawWire({ stores: { 'workout-days': [], 'workout-logs': [{ key: 'x', value: ['object', [['id', ['string', 'x']], ['id', ['string', 'x']]]] }] } })],
    ['wrong primitive type', rawWire({ stores: { 'workout-days': [{ key: 'days', value: ['number', '1'] }], 'workout-logs': [] } })],
  ])('rejects %s wire input', (_label, wire) => {
    const api = requireBackupAPI(gymStore)
    expect(() => api.decodeBackup(wire)).toThrow()
  })

  const invalidSnapshots: { label: string; mutate: (snapshot: BackupSnapshot) => void }[] = [
    { label: 'key/id mismatch', mutate: snapshot => { snapshot.stores['workout-logs'][0].key = 'different-id' } },
    { label: 'duplicate log keys', mutate: snapshot => { snapshot.stores['workout-logs'].push(snapshot.stores['workout-logs'][0]) } },
    { label: 'missing required log field', mutate: snapshot => { Reflect.deleteProperty(Object(snapshot.stores['workout-logs'][0].value), 'date') } },
    { label: 'wrong log field type', mutate: snapshot => { Reflect.set(Object(snapshot.stores['workout-logs'][0].value), 'exercises', 'wrong') } },
    { label: 'wrong day shape', mutate: snapshot => { snapshot.stores['workout-days'][0].value = [{ id: 'x' }] } },
    { label: 'wrong optional field type', mutate: snapshot => {
      const log = snapshot.stores['workout-logs'][0].value
      if (typeof log !== 'object' || log === null) throw new Error('Invalid fixture')
      const exercises: unknown = Reflect.get(log, 'exercises')
      if (!Array.isArray(exercises)) throw new Error('Invalid fixture')
      const exercise: unknown = exercises[0]
      if (typeof exercise !== 'object' || exercise === null) throw new Error('Invalid fixture')
      const sets: unknown = Reflect.get(exercise, 'sets')
      if (!Array.isArray(sets)) throw new Error('Invalid fixture')
      Reflect.set(Object(sets[0]), 'weightUnit', 'unknown-unit')
    } },
  ]
  it.each(invalidSnapshots)('validates $label completely before any destination write', async ({ mutate }) => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    mutate(snapshot)
    const destination = await openSyntheticDatabase('gt-data-01-invalid-destination')
    const addSpy = vi.spyOn(IDBObjectStore.prototype, 'add')
    await expect(api.restoreBackup(destination, snapshot, destination.name)).rejects.toThrow()
    expect(addSpy).not.toHaveBeenCalled()
    expect(await readRawDatabase(destination)).toStrictEqual({ 'workout-days': [], 'workout-logs': [] })
    expect(() => api.encodeBackup(snapshot)).toThrow()
  })

  const incompatibleSchemas: [string, SyntheticSchemaOptions][] = [
    ['version', { version: 2 }], ['missing store', { missingLogs: true }],
    ['wrong days keyPath', { daysKeyPath: 'id' }], ['wrong logs keyPath', { logsKeyPath: 'other' }],
    ['autoIncrement', { autoIncrement: true }], ['extra store', { extraStore: true }], ['index', { index: true }],
  ]
  it.each(incompatibleSchemas)('rejects incompatible %s schema on capture and restore', async (_label, options) => {
    const api = requireBackupAPI(gymStore)
    const db = await openSyntheticDatabase('gt-data-01-incompatible', options)
    const before = Array.from(db.objectStoreNames)
    await expect(api.captureBackup(db, db.name)).rejects.toThrow()
    await expect(api.restoreBackup(db, createBackupSnapshot(), db.name)).rejects.toThrow()
    expect(Array.from(db.objectStoreNames)).toStrictEqual(before)
    expect(db.version).toBe(options.version ?? 1)
  })

  it('requires explicit matching synthetic authorization and never opens another database', async () => {
    const api = requireBackupAPI(gymStore)
    const db = await openSyntheticDatabase('gt-data-01-authorized')
    const openSpy = vi.spyOn(indexedDB, 'open')
    await expect(api.captureBackup(db, 'gt-data-01-other')).rejects.toThrow()
    await expect(api.captureBackup(db, 'gym-db')).rejects.toThrow()
    await expect(api.restoreBackup(db, createBackupSnapshot(), 'gt-data-01-other')).rejects.toThrow()
    expect(openSpy).not.toHaveBeenCalled()
    expect(await readRawDatabase(db)).toStrictEqual({ 'workout-days': [], 'workout-logs': [] })
  })

  it('rejects the source as destination and either occupied store without changing it', async () => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    const source = await openSyntheticDatabase(snapshot.sourceName)
    await expect(api.restoreBackup(source, snapshot, source.name)).rejects.toThrow()
    for (const occupiedStore of ['workout-days', 'workout-logs'] as const) {
      const db = await openSyntheticDatabase(`gt-data-01-occupied-${occupiedStore}`)
      if (occupiedStore === 'workout-days') await db.add(occupiedStore, [], 'days')
      else await db.add(occupiedStore, { id: 'existing-synthetic-record' })
      const before = structuredClone(await readRawDatabase(db))
      await expect(api.restoreBackup(db, snapshot, db.name)).rejects.toThrow()
      expect(await readRawDatabase(db)).toStrictEqual(before)
    }
  })

  it('checks emptiness and writes both stores in the same transaction and resolves after complete', async () => {
    const api = requireBackupAPI(gymStore)
    const db = await openSyntheticDatabase('gt-data-01-atomic-destination')
    const raw = unwrap(db)
    const original = raw.transaction.bind(raw)
    const writes: { stores: string[]; completed: boolean; adds: number; counts: number }[] = []
    const transactionSpy = vi.spyOn(raw, 'transaction').mockImplementation((names, mode, options) => {
      const tx = original(names, mode, options)
      if (mode === 'readwrite') {
        const record = { stores: typeof names === 'string' ? [names] : Array.from(names), completed: false, adds: 0, counts: 0 }
        tx.addEventListener('complete', () => { record.completed = true })
        writes.push(record)
      }
      return tx
    })
    const nativeAdd = IDBObjectStore.prototype.add
    const nativeCount = IDBObjectStore.prototype.count
    const addSpy = vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
      const record = writes[writes.length - 1]
      if (record) record.adds += 1
      return key === undefined ? nativeAdd.call(this, value) : nativeAdd.call(this, value, key)
    })
    const countSpy = vi.spyOn(IDBObjectStore.prototype, 'count').mockImplementation(function (this: IDBObjectStore, query?: IDBValidKey | IDBKeyRange) {
      const record = writes[writes.length - 1]
      if (record) record.counts += 1
      return nativeCount.call(this, query)
    })
    const snapshot = createBackupSnapshot()
    await api.restoreBackup(db, snapshot, db.name)
    transactionSpy.mockRestore(); addSpy.mockRestore(); countSpy.mockRestore()
    expect(writes).toHaveLength(1)
    expect(writes[0].stores.slice().sort()).toStrictEqual(['workout-days', 'workout-logs'])
    expect(writes[0].completed).toBe(true)
    expect(writes[0].counts).toBeGreaterThanOrEqual(2)
    expect(writes[0].adds).toBe(3)
    expect(await readRawDatabase(db)).toStrictEqual(snapshot.stores)
  })

  it('rolls back after a first successful visible write and settles abort before rejection', async () => {
    const api = requireBackupAPI(gymStore)
    const db = await openSyntheticDatabase('gt-data-01-rollback-destination')
    const snapshot = createBackupSnapshot()
    let firstWriteSucceeded = false
    let firstWriteVisible = false
    let abortSettled = false
    let injected = false
    const nativeAdd = IDBObjectStore.prototype.add
    const addSpy = vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
      const request = key === undefined ? nativeAdd.call(this, value) : nativeAdd.call(this, value, key)
      if (!injected && this.transaction.db.name === db.name) {
        injected = true
        const store = this
        request.addEventListener('success', () => {
          firstWriteSucceeded = true
          const read = store.get(request.result)
          read.addEventListener('success', () => {
            firstWriteVisible = read.result !== undefined
            store.transaction.addEventListener('abort', () => { abortSettled = true })
            store.transaction.abort()
          })
        })
      }
      return request
    })
    await expect(api.restoreBackup(db, snapshot, db.name)).rejects.toThrow()
    expect(firstWriteSucceeded).toBe(true)
    expect(firstWriteVisible).toBe(true)
    expect(abortSettled).toBe(true)
    addSpy.mockRestore()
    expect(await readRawDatabase(db)).toStrictEqual({ 'workout-days': [], 'workout-logs': [] })
    const recovery = await openSyntheticDatabase('gt-data-01-after-rollback')
    await api.restoreBackup(recovery, snapshot, recovery.name)
    expect(await readRawDatabase(recovery)).toStrictEqual(snapshot.stores)
  })

  it('recovers from intact independent text after interruption of a disposable migration and reopen', async () => {
    const api = requireBackupAPI(gymStore)
    const snapshot = createBackupSnapshot()
    const source = await openSyntheticDatabase(snapshot.sourceName)
    await seedSyntheticDatabase(source, snapshot)
    const expected = structuredClone(await readRawDatabase(source))
    const original = api.encodeBackup(await api.captureBackup(source, source.name))
    const independentFileCopy = `${original}`
    const disposable = await openSyntheticDatabase('gt-data-01-disposable')
    await api.restoreBackup(disposable, api.decodeBackup(independentFileCopy), disposable.name)
    disposable.close()
    expect(await interruptSyntheticMigration('gt-data-01-disposable')).toStrictEqual({ upgradeStarted: true, aborted: true })
    const reopenedDisposable = await openSyntheticDatabase('gt-data-01-disposable')
    expect(reopenedDisposable.version).toBe(1)
    expect(Array.from(reopenedDisposable.objectStoreNames)).not.toContain('synthetic-migration-must-rollback')
    expect(await readRawDatabase(reopenedDisposable)).toStrictEqual(expected)
    const recovered = await openSyntheticDatabase('gt-data-01-final-recovery')
    await api.restoreBackup(recovered, api.decodeBackup(original), recovered.name)
    recovered.close()
    const reopened = await openSyntheticDatabase('gt-data-01-final-recovery')
    expect(await readRawDatabase(reopened)).toStrictEqual(expected)
    expect(await readRawDatabase(source)).toStrictEqual(expected)
    expect(original).toBe(independentFileCopy)
  })
})
