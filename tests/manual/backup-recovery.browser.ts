import * as gymStore from '@/lib/gym-store'
import { createBackupSnapshot, equalBackupValues, requireBackupAPI } from '../fixtures/backup'
import { interruptSyntheticMigration, openSyntheticDatabase, readRawDatabase, seedSyntheticDatabase } from '../helpers/backup-database'

const SOURCE = 'gt-data-01-browser-source'
const DESTINATION = 'gt-data-01-browser-destination'
const DISPOSABLE = 'gt-data-01-browser-disposable'
const RECOVERY = 'gt-data-01-browser-recovery'
const stateKey = 'gt-data-01-browser-state'
const status = document.querySelector('#status')
let originalText: string | undefined
let originalHash: string | undefined
let downloadURL: string | undefined

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
}

function report(message: string): void {
  if (status) status.textContent = message
}

function rememberDestination(name: string): void {
  localStorage.setItem(stateKey, JSON.stringify({ destination: name }))
}

function readRememberedDestination(): string {
  const text = localStorage.getItem(stateKey)
  assert(text !== null, 'No hay ensayo previo para verificar')
  const value: unknown = JSON.parse(text)
  assert(typeof value === 'object' && value !== null, 'Estado sintético inválido')
  const destination: unknown = Reflect.get(value, 'destination')
  assert(destination === DESTINATION || destination === RECOVERY, 'Destino no autorizado')
  return destination
}

async function seed(): Promise<{ seeded: true; source: string }> {
  const db = await openSyntheticDatabase(SOURCE)
  try {
    const before = await readRawDatabase(db)
    assert(before['workout-days'].length === 0 && before['workout-logs'].length === 0, 'Fuente ya ocupada; utiliza un perfil temporal nuevo')
    const fixture = createBackupSnapshot(SOURCE)
    await seedSyntheticDatabase(db, fixture)
    assert(equalBackupValues(await readRawDatabase(db), fixture.stores), 'La fuente no coincide con la fixture independiente')
    report('Fuente sintética confirmada en IndexedDB real.')
    return { seeded: true, source: SOURCE }
  } finally {
    db.close()
  }
}

async function capture(): Promise<{ hash: string; bytes: number }> {
  const api = requireBackupAPI(gymStore)
  const db = await openSyntheticDatabase(SOURCE)
  try {
    const expected = createBackupSnapshot(SOURCE)
    const before = await readRawDatabase(db)
    assert(equalBackupValues(before, expected.stores), 'Fuente inesperada')
    const snapshot = await api.captureBackup(db, SOURCE)
    assert(equalBackupValues(snapshot, expected), 'Captura no conserva el estado exacto')
    const text = api.encodeBackup(snapshot)
    assert(equalBackupValues(api.decodeBackup(text), expected), 'El archivo no conserva el estado exacto')
    if (originalText !== undefined) assert(text === originalText, 'El respaldo original debe permanecer intacto')
    originalText = text
    originalHash = await sha256(text)
    assert(equalBackupValues(await readRawDatabase(db), before), 'Captura alteró la fuente')
    const link = document.querySelector('#download')
    assert(link instanceof HTMLAnchorElement, 'Falta enlace de descarga')
    if (downloadURL) URL.revokeObjectURL(downloadURL)
    downloadURL = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    link.href = downloadURL
    link.hidden = false
    report(`Respaldo listo para guardar como archivo independiente. SHA-256: ${originalHash}`)
    return { hash: originalHash, bytes: new TextEncoder().encode(text).byteLength }
  } finally {
    db.close()
  }
}

async function loadOriginal(text: string): Promise<{ hash: string; validated: true }> {
  const api = requireBackupAPI(gymStore)
  assert(equalBackupValues(api.decodeBackup(text), createBackupSnapshot(SOURCE)), 'El archivo no es la fixture sintética exacta')
  const hash = await sha256(text)
  if (originalHash !== undefined) assert(hash === originalHash && text === originalText, 'El archivo original cambió')
  originalText = text
  originalHash = hash
  report(`Archivo independiente validado. SHA-256: ${hash}`)
  return { hash, validated: true }
}

async function restore(): Promise<{ restored: true; hash: string; networkOnline: boolean }> {
  const api = requireBackupAPI(gymStore)
  assert(originalText !== undefined && originalHash !== undefined, 'Carga primero el archivo original independiente')
  const text = originalText
  const hash = originalHash
  const db = await openSyntheticDatabase(DESTINATION)
  try {
    await api.restoreBackup(db, api.decodeBackup(text), DESTINATION)
    assert(equalBackupValues(await readRawDatabase(db), createBackupSnapshot(SOURCE).stores), 'Recuperación diferente de la fixture')
    assert(await sha256(originalText) === hash, 'El respaldo original cambió')
    rememberDestination(DESTINATION)
    report(`Recuperación confirmada. navigator.onLine=${navigator.onLine}. Recarga y verifica persistencia por separado.`)
    return { restored: true, hash, networkOnline: navigator.onLine }
  } finally {
    db.close()
  }
}

async function failMigration(): Promise<{ migrationAborted: true; recovered: true; hash: string; networkOnline: boolean }> {
  const api = requireBackupAPI(gymStore)
  assert(originalText !== undefined && originalHash !== undefined, 'Carga primero el archivo original independiente')
  const text = originalText
  const hash = originalHash
  const disposable = await openSyntheticDatabase(DISPOSABLE)
  try {
    await api.restoreBackup(disposable, api.decodeBackup(text), DISPOSABLE)
  } finally {
    disposable.close()
  }
  const outcome = await interruptSyntheticMigration(DISPOSABLE)
  assert(outcome.upgradeStarted && outcome.aborted, 'No se acreditó interrupción de la migración')
  const reopened = await openSyntheticDatabase(DISPOSABLE)
  try {
    assert(reopened.version === 1 && !reopened.objectStoreNames.contains('synthetic-migration-must-rollback'), 'La evolución fallida dejó cambios de esquema')
    assert(equalBackupValues(await readRawDatabase(reopened), createBackupSnapshot(SOURCE).stores), 'La copia desechable no hizo rollback')
  } finally {
    reopened.close()
  }
  const recovery = await openSyntheticDatabase(RECOVERY)
  try {
    await api.restoreBackup(recovery, api.decodeBackup(text), RECOVERY)
    assert(equalBackupValues(await readRawDatabase(recovery), createBackupSnapshot(SOURCE).stores), 'Recuperación posterior inexacta')
  } finally {
    recovery.close()
  }
  const source = await openSyntheticDatabase(SOURCE)
  try {
    assert(equalBackupValues(await readRawDatabase(source), createBackupSnapshot(SOURCE).stores), 'Fuente original alterada')
  } finally {
    source.close()
  }
  assert(await sha256(text) === hash && originalText === text, 'El respaldo original cambió')
  rememberDestination(RECOVERY)
  report(`Migración sintética abortada y recuperación confirmada. SHA-256 original: ${hash}`)
  return { migrationAborted: true, recovered: true, hash, networkOnline: navigator.onLine }
}

async function verifyReload(): Promise<{ persisted: true; destination: string; networkOnline: boolean }> {
  const destination = readRememberedDestination()
  const db = await openSyntheticDatabase(destination)
  try {
    assert(equalBackupValues(await readRawDatabase(db), createBackupSnapshot(SOURCE).stores), 'Persistencia tras recarga no coincide con fixture')
    report('Persistencia tras recarga verificada en IndexedDB real; no equivale a offline completo PWA.')
    return { persisted: true, destination, networkOnline: navigator.onLine }
  } finally {
    db.close()
  }
}

const rehearsal = { seed, capture, loadOriginal, restore, failMigration, verifyReload, getOriginalText: () => originalText }
declare global {
  interface Window { backupRehearsal: typeof rehearsal }
}
window.backupRehearsal = rehearsal

function bind(id: string, action: () => Promise<unknown>): void {
  document.getElementById(id)?.addEventListener('click', () => {
    void action().catch(error => report(error instanceof Error ? error.message : 'Fallo del ensayo sintético'))
  })
}
bind('seed', seed)
bind('capture', capture)
bind('restore', restore)
bind('fail-migration', failMigration)
bind('verify', verifyReload)
document.getElementById('backup-file')?.addEventListener('change', event => {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement) || !input.files?.[0]) return
  void input.files[0].text().then(loadOriginal).catch(error => report(error instanceof Error ? error.message : 'Archivo inválido'))
})
