import type { IDBPDatabase } from 'idb'
import { createSyntheticWorkoutDay, createSyntheticWorkoutLog } from './workouts'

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

export interface BackupAPI {
  captureBackup(db: IDBPDatabase, authorizedName: string): Promise<BackupSnapshot>
  encodeBackup(snapshot: unknown): string
  decodeBackup(text: string): BackupSnapshot
  restoreBackup(db: IDBPDatabase, snapshot: unknown, authorizedName: string): Promise<void>
}

// The baseline namespace exists; capability absence is checked at runtime, not import time.
export function requireBackupAPI(namespace: object): BackupAPI {
  const names = ['captureBackup', 'encodeBackup', 'decodeBackup', 'restoreBackup'] as const
  for (const name of names) {
    if (typeof Reflect.get(namespace, name) !== 'function') {
      throw new Error(`Approved backup API is absent: ${name}`)
    }
  }
  return namespace as BackupAPI
}

export function createBackupSnapshot(sourceName = 'gt-data-01-source'): BackupSnapshot {
  const day = createSyntheticWorkoutDay()
  const log = createSyntheticWorkoutLog()
  const orphan = createSyntheticWorkoutLog()
  orphan.id = 'synthetic-workout-log-z-orphan'
  orphan.dayId = 'synthetic-deleted-day'
  orphan.dayName = 'Rutina histórica eliminada'
  orphan.exercises[0].exerciseId = 'synthetic-deleted-exercise'
  const extra = {
    undefinedValue: undefined,
    nullValue: null,
    booleanValue: false,
    positiveZero: 0,
    negativeZero: -0,
    markerObject: { tag: 'undefined', value: ['undefined'] },
    markerArray: ['object', [['__proto__', ['undefined']]]],
    ordered: [3, undefined, 0, 'último'],
  }
  Object.defineProperty(extra, '__proto__', {
    value: { preserved: 'legitimate own data' }, enumerable: true,
    configurable: true, writable: true,
  })
  return {
    formatVersion: 1,
    schemaVersion: 1,
    sourceName,
    stores: {
      'workout-days': [{ key: 'days', value: [day] }],
      'workout-logs': [
        { key: log.id, value: { ...log, extra } },
        { key: orphan.id, value: orphan },
      ],
    },
  }
}

// Independent oracle: never uses the implementation's codec or normalizing JSON.
export function equalBackupValues(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true
  if (left === null || right === null || typeof left !== 'object' || typeof right !== 'object') return false
  if (Array.isArray(left) !== Array.isArray(right)) return false
  const leftKeys = Object.keys(left)
  const rightKeys = Object.keys(right)
  if (leftKeys.length !== rightKeys.length) return false
  if (Array.isArray(left) && Array.isArray(right) && left.length !== right.length) return false
  return leftKeys.every((key, index) => key === rightKeys[index]
    && Object.prototype.hasOwnProperty.call(right, key)
    && equalBackupValues(Reflect.get(left, key), Reflect.get(right, key)))
}
