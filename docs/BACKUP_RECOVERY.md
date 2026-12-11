# Minimum synthetic backup and recovery — GT-DATA-01

Status: technically completed within the agreed synthetic scope; G6 approved by the PO on 2026-12-10 (see evidence event E18). Scope: RF-006 / RNF-003, HU-006, AC-022 and the delivered part of AC-024. General restoration AC-007 and P-010 remain open. Never run this rehearsal against personal data or `gym-db`.

## Explicit connection API

The persistence module will reexport four operations from `gym-backup.ts`:

- `captureBackup(db, authorizedName)` → Promise of snapshot.
- `encodeBackup(snapshot)` → string independent file contents.
- `decodeBackup(text)` → validated snapshot.
- `restoreBackup(db, snapshot, authorizedName)` → Promise<void> after transaction completion.

Connections are supplied explicitly (`idb` IDBPDatabase); these operations never open a database. Every connection operation checks its name against the caller's explicit authorization, the `gt-data-01-` synthetic prefix and the v1 schema: exactly `workout-days` (out-of-line key) and `workout-logs` (keyPath `id`), no indexes/autoIncrement. Restore also rejects the source name as destination. Missing/incompatible stores or version fail without schema changes.

## Snapshot and wire v1

Snapshot fields are exactly `formatVersion: 1`, `schemaVersion: 1`, `sourceName: string` and `stores`. `stores` has exactly `workout-days` and `workout-logs`, each an ordered array of `{ key: string, value }`. Days may have no entry, or one entry at key `days` containing a WorkoutDay array. Logs have nonempty string keys equal to `WorkoutLog.id`.

Values support undefined, null, booleans, strings, finite numbers including negative zero, dense arrays and plain objects with own enumerable string data properties, recursively. Preserve absent versus present undefined, order, zero and all extra supported properties. Reject NaN/infinity, bigint, symbols, functions, cycles, sparse arrays, non-plain objects, symbol keys, accessors and non-enumerable/custom array properties. Never coerce unsupported input.

Wire envelope has the same metadata/stores/entries, but every entry value is a tagged node:

| Value | Node |
| --- | --- |
| undefined / null | `["undefined"]` / `["null"]` |
| boolean / finite number / string | `["boolean", value]` / `["number", value]` / `["string", value]` |
| negative zero | `["negative-zero"]` |
| dense array | `["array", [nodes...]]` |
| plain object | `["object", [[key, node], ...]]` |

Tags and envelope shapes are exact; object entry names must be unique. User arrays/objects are always encoded, so marker-looking data cannot collide with tags. Names including `__proto__` remain own data properties, never prototype mutations. Parse as data, without eval or merging into runtime configuration.

Validate domain-required fields and types before any write. Optional fields accept undefined; additional supported data properties remain intact. Do not introduce new numerical ranges, normalize dates/strings, reject historical orphans, deduplicate nested identities or reconstruct missing planning.

## Transaction and recovery requirements

Capture raw keys/values from both stores in one readonly transaction; never call `getWorkoutDays()`, which can insert defaults. Await capture completion.

Validate the complete snapshot before a write transaction. Check BOTH destination stores are empty and add BOTH sets of records in the SAME readwrite transaction. Use additions, never overwrite/clear/merge. On any error abort and await settlement; report success exclusively after `tx.done`. Tests must observe one successful insertion before inducing failure and prove complete rollback after settlement.

Keep an independent original backup file and SHA-256 outside IndexedDB. Use a derived copy for restoring. Interrupt a synthetic upgrade only on a disposable recovered copy; recover again into a different empty destination from the untouched original and compare exact state.

## Planned operational rehearsal

Use only a new task-owned Chromium profile, loopback origin and `gt-data-01-` databases. The manual harness creates explicit synthetic connections and never imports/runs App. Demonstrate real IndexedDB persistence after page reload separately from capture/restore with resources preloaded and the network disabled. This does not demonstrate full offline PWA, cold start, installation or updating.

Before any future real migration: obtain separate authorization, create an actual independent backup of the real pre-change state, verify recoverability and document the return path. Synthetic rehearsal alone never opens that migration gate.

## Rehearsal procedure and stop conditions

The operational harness is `tests/manual/backup-recovery.html`, served beneath the existing `/gymtracker/` base path from an isolated project copy. Use a fresh task-owned browser profile; never navigate to App or attach a personal profile. The harness uses only four `gt-data-01-browser-` databases: source, destination, disposable and recovery. If any destination is occupied, stop and retain it for diagnosis; do not clear it to make a retry pass.

1. Seed the synthetic source and capture it. Save the download as an independent file outside IndexedDB and record its SHA-256. Keep the original immutable.
2. Reload the page with loopback available, capture again and compare the source against the independent fixture and the original hash. This checks real persistence separately from offline execution.
3. Load the downloaded original through the file input, verify its hash, then disable browser networking after resources have loaded. Capture and restore into the empty destination. Compare all keys/values with the independent fixture.
4. Restore a derived snapshot into the disposable database, close it and deliberately abort its upgrade transaction after creating a temporary store. Reopen at v1 and verify both schema rollback and exact records.
5. Recover from the unchanged original into the other empty recovery database. Verify source, recovered state and original file hash. No fallback may overwrite a populated destination.
6. Restore loopback connectivity, reload and verify the remembered recovery destination. This is a separate persistence check; it does not claim offline page loading or service worker support.

On a request failure, occupied destination, invalid file, incompatible schema or failed comparison, keep the independent original and stop the affected step. Diagnose within the approved scope and cumulative retry budget. A later attempt uses a separately authorized empty destination/profile; personal storage must never be reset.

Execution results, manifests, review findings and the approved technical closure are recorded in [the GT-DATA-01 evidence](engineering-evidence/GT-DATA-01/20261210-01/evidence.md). The harness is a synthetic engineering rehearsal, not a general export/import UI.

## Verified local results — 2026-12-10

The isolated run passed all 57 backup cases and all 79 suite cases, both typechecks and the production build. A focused feedback cycle preserved the original expectations, corrected cross-realm handling of the synthetic migration helper and added two Array-subclass rejection cases. The implementation also waits for the terminal transaction event as well as `tx.done`, whose rejection can precede final abortion.

Chromium 157.0.8103.38 verified source and recovery persistence across real page reloads. The independent downloaded file contained 3,328 bytes, SHA-256 `e456d9a60b24bf5a68aac10c6f2b91da0ac633164b40e46ac9c9fdb4da03d9cc`, unchanged after the aborted disposable upgrade and recovery. Capture/restore/failed-migration recovery ran with network disabled and no new page requests. Exactly four synthetic databases remained at schema v1, with no service worker controlling the harness.

These results establish the synthetic procedure only. They do not establish full offline PWA loading, installation/update, general restoration AC-007, merge/replace policy P-010 or authorization for a real schema migration. Lint and coverage were not run; ESLint infrastructure is unavailable in the approved scope. Build warnings for chunk size and old Browserslist data remain.

## Technical closure — G6 approved

On 2026-12-10 the PO explicitly approved G6 within the agreed scope and accepted the 79 tests, both typechecks, isolated build, independent reviews and operational Chromium rehearsal. Evidence event E18 records that decision separately from the original REAL executions and static reviews. The unchanged executable inputs allow those results to remain valid; the documentation-only closure did not rerun them.

This approval closes GT-DATA-01 technically within the synthetic scope. It does not authorize commits, publication, a real migration or work on another increment. All limitations and open AC-007/P-010 decisions above remain in force.
