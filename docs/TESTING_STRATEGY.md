# Estrategia de pruebas de GymTracker

Estado al 2026-12-09: infraestructura mínima GT-ENG-02, sobre baseline `dddecc2c18a064865115df70a6bcb305ce8d463c`. Véase [ENGINEERING_BACKLOG.md](ENGINEERING_BACKLOG.md) para resultados, autorizaciones, advertencias y trabajo pendiente. Los requisitos funcionales de referencia siguen siendo los borradores de revisión 2 de [REQUIREMENTS.md](REQUIREMENTS.md) y [BACKLOG.md](BACKLOG.md).

## Entorno y versiones

Entorno comprobado en el ensayo aislado y en los controles finales: Linux, Node **22.13.0**, npm **10.9.2**. El proyecto no declara `engines`; Vitest 5.1.2 exige Node `^22.12.0 || ^24.0.0 || >=26.0.0`. La compatibilidad de Node con Vite por sí sola no garantiza poder ejecutar las pruebas. Este documento registra el hallazgo LOW recuperado de arquitectura; no modifica políticas de versiones.

| Herramienta | Versión del lockfile | Función |
| --- | --- | --- |
| Vitest | 5.1.2 | Runner |
| jsdom | 26.1.0 | DOM simulado |
| `@testing-library/react` | 16.3.3 | Renderizado y consultas accesibles |
| `@testing-library/dom` | 10.4.2 | Dependencia DOM explícita |
| `@testing-library/user-event` | 14.6.14 | Interacciones asíncronas |
| fake-indexeddb | 6.2.9 | IndexedDB en memoria |
| TypeScript | 5.7.3 | Comprobación estática estricta |
| React / React DOM | 19.2.4 | Aplicación existente |
| Vite | 6.4.2 | Build existente; rango declarado `^6.3.1` |

Las seis herramientas de pruebas se fijaron como dependencias de desarrollo. El lockfile npm conserva la resolución ensayada, incluidas tres actualizaciones transitivas aceptadas: `@jridgewell/sourcemap-codec` 1.5.5 → 1.6.0, `picomatch` 4.0.4 → 4.0.7 y `tinyglobby` 0.2.15 → 0.2.17. No se modificó `pnpm-lock.yaml`. La elección general del gestor sigue pendiente; este incremento se verificó con npm.

## Comandos

Desde la raíz, con las dependencias ya disponibles:

| Comando | Alcance |
| --- | --- |
| `npm run typecheck` | `tsc -p tsconfig.json --noEmit --incremental false`: `src` y `vite.config.ts` |
| `npm run typecheck:tests` | `tsc -p tsconfig.test.json --noEmit --incremental false`: `src`, `tests` y `vitest.config.ts` |
| `npm test` | `vitest run --config vitest.config.ts`: una ejecución sin watch |
| `npm run test:watch` | Runner interactivo; disponible, no ejecutado en este cierre |
| `git diff --check` | Whitespace de cambios rastreados sin preparar |
| `git diff --cached --check` | Whitespace de todos los cambios preparados antes del commit |

Los typechecks no emiten archivos ni actualizan `tsconfig.tsbuildinfo`. El tsconfig raíz no tiene proyectos referenciados. `tsconfig.test.json` hereda sus opciones y mantiene `strict`, sin globals implícitos de Vitest.

`npm run build` conserva `tsc -b && vite build`; puede generar `dist/` y modificar `tsconfig.tsbuildinfo`, por lo que el build de GT-ENG-02 se ensayó en una copia aislada. No se repitió en el cierre final. `npm run lint` sigue declarado, pero no se localizó infraestructura ESLint utilizable en el alcance; su reparación es un cambio separado. No hay comandos aprobados de cobertura ni E2E.

Una instalación necesita autorización explícita. El ensayo previo aceptado ejecutó `npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --registry=https://registry.npmjs.org` en una copia temporal desde Git, con configuración, caché y logs aislados, y obtuvo código 0. Este documento no autoriza repetir instalaciones ni solicitudes externas.

## Estructura efectiva

```text
vitest.config.ts
tsconfig.test.json
tests/
  setup.ts
  helpers/indexeddb.ts
  fixtures/workouts.ts
  smoke.test.tsx
```

- `vitest.config.ts`: configuración independiente, plugin React, alias `@` hacia `src`, entorno jsdom, globals desactivados, aislamiento por archivo y descubrimiento `tests/**/*.test.{ts,tsx}`. Su caché queda en `node_modules/.cache/vitest`. No importa la configuración productiva ni activa la PWA.
- `tests/setup.ts`: instala almacenamiento nuevo antes de cada prueba. Después limpia React y, mediante bloques `finally`, cierra conexiones, limpia/restaura mocks y restaura globals.
- `tests/helpers/indexeddb.ts`: crea una fábrica `fake-indexeddb` por prueba, sustituye los globals IndexedDB y registra conexiones abiertas para cerrarlas. No borra ni migra bases del navegador.
- `tests/fixtures/workouts.ts`: fábricas de objetos nuevos exclusivamente sintéticos, con IDs explícitos, unidades, ceros, campos ausentes y `undefined`.
- `tests/smoke.test.tsx`: dos pruebas de interacción y persistencia mínima; sin snapshots ni dependencias adicionales de aserciones.

## Aislamiento y garantías actuales

El runner funciona en Node/jsdom, sin abrir el perfil habitual ni usar IndexedDB real, cuentas, credenciales o entrenamientos personales. La fábrica se renueva por prueba y los globals se restauran. La configuración no registra service workers ni usa cachés del navegador. Las pruebas actuales no necesitan solicitudes externas.

La prueba de `ExerciseLogger` pulsa el botón accesible «Agregar serie» con `await user.click`. Compara todas las llamadas del callback y las series completas con `toStrictEqual`, incluida numeración, unidad, valores y `duration: undefined`.

La prueba del store guarda y lee un registro sintético a través de las funciones productivas bajo jsdom, donde existe `window`. Compara el arreglo completo con `toStrictEqual`; la ruta alternativa sin navegador que devuelve un arreglo vacío no satisface esta expectativa. El valor esperado se obtiene con `structuredClone(log)` antes de guardar, por lo que una mutación del argumento no altera también la expectativa. La copia preserva campos `undefined` explícitos, campos ausentes, IDs, `kg`/`lbs`, ceros y duración.

Esta escritura/lectura comprueba el contrato mínimo con IndexedDB simulado. No equivale a persistencia después de recargar o cerrar un navegador ni acredita ausencia de fugas en cualquier escenario futuro. Las nuevas pruebas deben conservar el aislamiento y revisar conexiones o estado global que añadan.

Si posteriormente se autoriza E2E, se requerirán contextos efímeros, origen local y base vacía, además de control explícito de service workers y cachés. Nunca se utilizarán perfiles o bases personales como fixtures.

## Metodología RED/GREEN/REFACTOR

1. **Caracterización:** inspeccionar el comportamiento vigente y fijar las garantías aprobadas antes de un refactor significativo. Una caracterización puede pasar desde el inicio; no se inventa un RED. Los dos smoke tests actuales son evidencia de infraestructura y caracterización mínima, sin RED funcional atribuido.
2. **RED:** para un defecto o comportamiento futuro autorizado, escribir primero una prueba que compile y se ejecute, y registrar baseline, caso, comando, resultado esperado/observado y código de salida. El fallo debe deberse al comportamiento objetivo. Fallos de instalación, configuración, sintaxis o entorno no constituyen RED funcional. Un RED de tipos requiere un contrato estático expresamente aprobado.
3. **GREEN:** después de la autorización y el RED atribuible, realizar el cambio productivo mínimo y ejecutar las regresiones pertinentes junto con la caracterización. No omitir casos ni debilitar aserciones para obtener éxito.
4. **REFACTOR:** mejorar la estructura únicamente dentro del alcance aprobado, conservando contratos y pruebas verdes. Revisar diff, datos, tipos y riesgos; repetir controles cuando haya cambios que lo justifiquen.

En este cierre no se cambió producción ni se inició el ciclo de AUD-01. El agente TDD modificó exclusivamente la expectativa independiente autorizada; los controles los ejecutó el orquestador. Las pruebas futuras requieren su propio alcance y aprobación según AGENTS.md.

## Evidencia y límites

El ensayo aislado previo obtuvo código 0 en instalación, `npm ls --depth=0`, ambos typechecks, las dos pruebas y build. El cierre final volvió a ejecutar ambos typechecks y `npm test` con la copia independiente: código 0 en los tres; 2/2 pruebas, 1/1 archivo, sin diagnósticos de tipos. No se repitieron instalación ni build porque después del ensayo solo cambiaron la prueba y los dos documentos. Las huellas y el resumen del ensayo están en ENGINEERING_BACKLOG.md; los logs completos siguen en el directorio temporal indicado allí.

No se midió cobertura, no se ejecutó lint ni se ensayó un segundo build para determinismo binario. Tampoco se probaron flujos completos de rutinas, sesiones, historial o progreso, fallos de escritura, concurrencia, identidad histórica de AUD-01, restauración, recarga real, IndexedDB del navegador, móviles ni accesibilidad integral.

La compatibilidad con `/gymtracker/` y los artefactos PWA se inspeccionaron estáticamente en el build anterior. Quedan pendientes instalación, actualización, apertura en frío y funcionamiento offline. Se conservan sin corregir las advertencias de dependencias deprecadas, tamaño de chunk y Browserslist, y los hallazgos de idioma del manifest, iconos fuera del precache y dimensiones PNG inconsistentes, detallados en el backlog.

GT-ENG-02 proporciona infraestructura para AUD-12, HU-001/HU-002 y RNF-007. No acredita completos AC-001, **AC-002, AC-008 ni AC-019**, ni funcionamiento offline completo. GT-ENG-03 y AUD-01 permanecen pendientes; esta estrategia no autoriza comenzarlos.

## Incremento GT-DATA-01 — 2026-12-10

Actualización posterior al estado histórico anterior: GT-ENG-03 y GT-FIX-01 ya tienen cierres documentados en ENGINEERING_BACKLOG.md. Para GT-DATA-01, el PO autorizó G1–G5, ensayos exclusivamente sintéticos y controles en `/tmp/gt-data-01-20261210-01/project`, con dependencias copiadas por contenido e inode y cachés/salidas propias. No se instalaron herramientas ni se accedió a entrenamiento personal. El [registro](engineering-evidence/GT-DATA-01/20261210-01/evidence.md) conserva G2, el feedback deliberado y las huellas posteriores; el [procedimiento](BACKUP_RECOVERY.md) delimita la recuperación mínima.

- `tests/integration/gym-backup.test.ts`: 57 casos de captura, codec exacto, valores no admitidos, validación previa, compatibilidad, destinos ocupados, rollback después de una primera escritura visible, settlement antes del rechazo y recuperación tras upgrade abortado.
- `tests/fixtures/backup.ts`: fixture sintética y comparación independiente de valores/presencia/orden/ceros.
- `tests/helpers/backup-database.ts`: conexiones sintéticas explícitas, lectura cruda y aborto de upgrade desechable; observa y verifica tanto el rechazo de apertura como `tx.done`, incluso entre contextos DOMException distintos.
- `tests/manual/backup-recovery.html` y `.browser.ts`: ensayo operativo sin App ni service worker; archivo real independiente, recargas reales y procedimiento con recursos precargados y red deshabilitada.

Resultado real: `npm test -- tests/integration/gym-backup.test.ts` 57/57 PASS; `npm test` 79/79 PASS, seis archivos sin omisiones; `npm run typecheck`, `npm run typecheck:tests` y build aislado PASS. Los controles npm denegaron por seccomp sockets distintos de AF_UNIX, con configuración y cachés aisladas. El navegador solo utilizó loopback y un perfil temporal nuevo. Las 22 regresiones anteriores y sus ocho archivos se conservaron byte a byte.

El ensayo operativo con Chromium 157.0.8103.38 verificó el archivo descargado de 3.328 bytes y SHA-256 intacto, recuperación exacta después de aborto de migración en copia desechable, fuente intacta y persistencia después de recarga. Con recursos precargados, captura/restauración/recuperación funcionaron con `navigator.onLine=false` y cero solicitudes nuevas. Esto acredita AC-022 sintética y la parte procedimental de AC-024; no acredita apertura offline en frío, instalación/actualización PWA ni flujos completos de rutinas/sesiones/historial/progreso.

Lint sigue NO EJECUTADO: no hay binario/configuración ESLint utilizable; reparación excluida. Cobertura, E2E general, móviles y accesibilidad integral no ejecutados. El build mantiene advertencias de tamaño de chunk y datos Browserslist antiguos. La aceptación en un despliegue no aplica a esta tarea local. Las tres revisiones independientes finalizaron sin hallazgos; la matriz final y la aprobación explícita G6 del PO (2026-12-10, E18) constan en la evidencia. GT-DATA-01 queda completado técnicamente en su alcance sintético. El cierre documental contrastó las huellas y reutilizó los controles vigentes sin repetirlos ni añadir agentes; conserva la procedencia REAL/ESTÁTICA original. No hay autorización Git/publicación implícita.

## GT-FEAT-01 — exclusión del guardado manual (incremento acotado cerrado)

Primer incremento acotado, autorizado en `fix/gt-feat-01-save-in-flight` sobre `2cced076c204086fc3975041d80178a5808df3df`. [Registro de ejecución](engineering-evidence/GT-FEAT-01/20261210-02/evidence.md): pruebas y producción asignadas respectivamente a TDD Guide y Developer nativos; controles ejecutados por el orquestador y revisión estática independiente por Code Reviewer. Ningún agente modificó rutas ajenas a su propiedad.

`tests/components/workout-session.save-in-flight.test.tsx` añade seis casos con promesas controladas: pendiente/resolución y nueva escritura; reentrada DOM síncrona antes de retornar el primer handler; cuota y aborto con progreso conservado y nuevo intento; callback síncrono que lanza; callback asíncrono rechazado sin prolongar la exclusión ni liberar una escritura posterior. No se interceptan rechazos no gestionados ni se inspeccionan detalles internos de React. Los rechazos del store son simulados: no representan agotamiento real de cuota ni un nuevo ensayo de rollback IndexedDB.

El typecheck de pruebas pasó antes del RED funcional: objetivo 5 FAIL / 1 PASS, con tres errores no gestionados, sobre producción intacta. Tras congelar las pruebas, el objetivo pasó 6/6 sin errores no gestionados. La suite completa obtuvo 85/85 PASS en siete archivos, conservando los 79 casos existentes y sus huellas, incluidas identidad histórica y bloqueo de IDs duplicados. Ambos typechecks y build obtuvieron código 0. No hubo omisiones ni cambios de expectativas para GREEN.

Todos los controles se ejecutaron en `/tmp/gt-feat-01-20261210-02/project`, con dependencias copiadas y comprobadas por contenido e inode, configuración/caché/temporales propios y sockets externos denegados mediante filtro seccomp local al proceso. `dist`, cachés y salidas del build permanecieron en esa copia. Las entradas ejecutables coincidieron entre copia y repositorio. La CLI v1.1 verificó `manifest`, `scope` y cinco registros `control`; su éxito estructural se distingue de las salidas reales. El `compare` no satisfactorio de planificación conserva sus dos intentos consumidos, sin repetición; el registro identifica los contrastes equivalentes autorizados. El registro evolutivo se excluye de la igualdad de entradas ejecutables y su delta se revisa aparte.

G2–G5 verificados y G6 aprobado por el PO para este primer incremento acotado; GT-FEAT-01 no queda completo. Revisión independiente sin hallazgos; refactor adicional omitido por falta de beneficio. En el cierre se contrastaron las 20 entradas congeladas y las 94 entradas ejecutables originales: permanecen iguales. Se reutilizan las pruebas, ambos typechecks, build y revisión vigentes, sin repetirlos ni reintentar `compare`. La autorización independiente de un único commit local se limita a las cinco rutas aprobadas; el registro distingue cierre técnico y operación Git.

No se verificaron recarga real, apertura offline, actualización/instalación PWA ni E2E general. Lint sigue sin infraestructura utilizable; cobertura y aceptación móvil integral no ejecutadas. Las pruebas con red externa bloqueada no acreditan por sí solas funcionamiento offline PWA. Persisten las advertencias de chunk y Browserslist. No se modificó el esquema ni se utilizaron datos personales. Este incremento no entrega autoguardado, recuperación, idempotencia persistente, mensajes completos de error, protección de ediciones posteriores al contenido enviado ni coordinación entre pestañas; no cierra AC-003/004/006/019/023 completos.

## GT-FEAT-01 — recuperación del guardado manual (2026-12-20)

`workout-session.save-errors.test.tsx` cubre una escritura rechazada con valores y series conservados, un reintento exitoso con IndexedDB simulado y la recuperación de un fallo de actualización sin registros adicionales. También verifica que la edición se pause durante la escritura y la actualización y se habilite tras un rechazo de escritura. SAVE-04 ahora exige que un fallo síncrono de `onSaved` se pueda recuperar con una sola escritura confirmada.

RED inicial con tres fallos atribuibles y cinco casos que pasaron. La revisión detectó un riesgo de edición posterior al inicio del guardado y se corrigió con un segundo RED focalizado. Resultado final de 9/9 casos focalizados y 88/88 en ocho archivos, con `typecheck:tests` satisfactorio. La cuota se simula con un rechazo controlado y las comprobaciones de persistencia usan fake IndexedDB. La evidencia no incluye recarga en navegador ni comportamiento PWA sin conexión. [Registro del incremento](engineering-evidence/GT-FEAT-01/20261220-01/evidence.md).
