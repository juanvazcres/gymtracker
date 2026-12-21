# Backlog técnico y plan incremental de GymTracker

**Fecha de consolidación:** 2026-12-09. **Estado:** plan de trabajo; las nuevas fases requieren autorización independiente.

Fuente: plan incremental original de Codex/ECC y estado de Git y Smoke Tests reportados por el Product Owner. Consultar [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) para los hallazgos AUD y [BACKLOG.md](BACKLOG.md) para los requisitos e historias. El plan histórico se conserva íntegro abajo; sus solicitudes y comandos no constituyen autorización de ejecución actual.

## Estado al 10 de diciembre de 2026

| Trabajo | Estado reportado | Referencia |
| --- | --- | --- |
| GT-ENG-01: baseline documental | Completado | `4ea193c02ee5bc9101107467d5967bde8df9bf31`, rama `chore/agentic-development`; `main` en `a948fd7` según referencias locales |
| Equipo de implementación | Smoke Test de solo lectura superado; escritura y ejecución del TDD Guide verificadas en GT-ENG-03 | Planner y Developer conservan únicamente la verificación previa de solo lectura |
| GT-ENG-02: infraestructura mínima de testing | Completado en el alcance autorizado; verificaciones y límites abajo | AUD-12; HU-001/HU-002; RNF-007; AC-001/AC-002 parcial |
| GT-ENG-03: caracterización | Completado en el alcance autorizado; resultados aceptados por el PO | CHAR-01 a CHAR-07 y dos smoke tests; evidencia y límites abajo |
| GT-FIX-01: asociación histórica por identidad | Completado en el alcance autorizado y probado; controles y contraste de huellas satisfactorios | AUD-01 resuelto en el alcance probado; RF-005; HU-007; AC-008 (parcial) |
| GT-DATA-01: respaldo y recuperación | Completado técnicamente en el alcance sintético; G6 aprobado por el PO | AUD-16; RF-006; HU-006; AC-022/AC-024 |
| GT-FEAT-01/02: autoguardado y recuperación | Pendiente de diseño y decisiones del PO | RF-002/003/004; P-001/P-002; AC-003 a AC-006 y AC-023 |
| GT-FEAT-01: exclusión de escrituras manuales simultáneas | Primer incremento acotado cerrado técnicamente; G6 aprobado por el PO | AUD-05 parcial; RF-004; RNF-005; HU-005; AC-006 parcial |

Los identificadores GT son etiquetas de planificación propuestas en la conversación; no sustituyen los identificadores funcionales. Las decisiones de producto pendientes y los límites de AGENTS.md se mantienen.

### GT-FEAT-01 — recuperación del guardado manual (2026-12-20)

Una escritura rechazada deja la sesión abierta, conserva los valores y vuelve a habilitar la edición y «Guardar». Si la escritura se confirma y falla el historial, el aviso confirma el guardado y «Reintentar actualización» solo repite la actualización. La edición se pausa entre el inicio de la escritura y la resolución de la actualización para evitar que se pierdan cambios posteriores a la copia enviada.

Los nueve casos focalizados y los 88 de la suite pasaron. El chequeo de tipos y la revisión independiente del cambio final terminaron correctamente. La verificación cubre el guardado manual local con datos sintéticos. El cierre técnico está pendiente de G6. [Registro del incremento](engineering-evidence/GT-FEAT-01/20261220-01/evidence.md).

### GT-FEAT-01 — exclusión del guardado manual (incremento acotado cerrado)

Rama `fix/gt-feat-01-save-in-flight`; baseline de implementación `2cced076c204086fc3975041d80178a5808df3df`. El PO aprobó G1 y la ejecución autónoma G2–G5 del primer incremento, con cinco rutas y dos intentos por bloqueador. Después aprobó G6 de este incremento y autorizó, de manera independiente, un único commit local de las cinco rutas con mensaje `fix: prevent concurrent workout session saves`. [Evidencia](engineering-evidence/GT-FEAT-01/20261210-02/evidence.md), eventos E07/E08. El cierre es parcial: GT-FEAT-01 no queda completo. Sin autorización de push, merge, despliegue o siguiente incremento.

`WorkoutSession` impide más de una escritura manual pendiente por instancia mediante una guardia síncrona, complementada por el botón deshabilitado. La exclusión cubre activaciones anteriores al siguiente render y se libera tanto en éxito como en rechazo. Un fallo conserva los ejercicios en memoria sin llamar a `onSaved`; los fallos síncronos/asíncronos posteriores del callback se contienen separadamente, sin alterar el bloqueo de otra escritura. No se añadió interfaz de errores ni se modificaron App, store, tipos compartidos o esquema IndexedDB.

TDD con promesas controladas: pruebas compiladas antes del RED; objetivo inicial 5 FAIL / 1 PASS y tres rechazos no gestionados. La reentrada DOM síncrona reproducía dos llamadas al store frente a una esperada. Con las mismas pruebas congeladas: objetivo 6/6 PASS sin rechazos no gestionados; suite 85/85 PASS en siete archivos, incluidos los 79 casos previos; ambos typechecks y build aislado PASS. Revisión independiente nativa de código sin hallazgos; revisión final del orquestador y contraste de alcance/huellas documentados. No se accedió a entrenamiento personal; controles en copia independiente con red externa bloqueada.

La CLI v1.1 capturó manifiestos y verificó alcance y registros de controles. `compare` conserva su resultado no satisfactorio y presupuesto agotado de la planificación (2/2); no se reintentó. Los contrastes equivalentes de solo lectura están identificados en el registro. Los cambios documentales finales conservan las entradas ejecutables verificadas; no se repitieron pruebas/build por ese delta.

Esta garantía es parcial: no resuelve autoguardado, recuperación, edición mientras se escribe, remontajes, reintentos después del commit, idempotencia persistente ni coordinación entre pestañas. La falta de mensajes completos de error y el riesgo preexistente de perder ediciones posteriores al contenido enviado permanecen explícitos. No se declaran completos AC-003/004/006/019/023. P-001/P-002 siguen abiertas; antes de cualquier futura modificación de esquema se mantiene AC-022 y su autorización específica. Lint no utilizable, cobertura, navegador/recarga real y PWA offline/instalación/actualización no ejecutados en este incremento. Persisten las advertencias de chunk y Browserslist.

### Resultado técnico de GT-DATA-01 — 2026-12-10 (G6 aprobado)

Rama `feat/gt-data-01-backup-recovery`; baseline/HEAD `50d51d383930f0ae4993008267f7be5b2e50fa7e`. El PO mantuvo G1–G5 al reanudar la sesión interrumpida. Se contrastaron las 13 huellas congeladas, los manifiestos originales y los recursos temporales; G2 siguió vigente y no se repitió el RED inicial. [Registro completo](engineering-evidence/GT-DATA-01/20261210-01/evidence.md), con autorizaciones, entregas nativas, feedback, manifiestos y presupuestos acumulados.

Se añadieron `gym-backup.ts` y únicamente reexportaciones aditivas en el store. La API recibe conexiones explícitas y autorización de nombres sintéticos; captura ambos stores en una lectura coherente, preserva claves/tipos/ausencias/undefined/ceros e identidades mediante un formato etiquetado, valida antes de escribir y restaura solo en destinos vacíos dentro de una transacción. Los rechazos esperan el aborto terminal, además de `tx.done`. No abre bases, cambia el esquema ni modifica CRUD. El [procedimiento](BACKUP_RECOVERY.md) documenta archivo independiente, SHA-256, recuperación y condiciones de parada.

Controles reales en copia temporal independiente: objetivo de respaldo 57/57 PASS; suite 79/79 PASS en seis archivos, incluidas las 22 regresiones existentes; ambos typechecks y build PASS. Se conservaron las expectativas originales durante el feedback: helper de migración portable entre contextos, espera terminal de aborto y dos regresiones de subclases de Array. Los tres bloqueadores se resolvieron con un intento de dos cada uno; el registro conserva también los presupuestos históricos.

En Chromium 157 aislado se descargó el archivo independiente de 3.328 bytes, SHA-256 `e456d9a60b24bf5a68aac10c6f2b91da0ac633164b40e46ac9c9fdb4da03d9cc`, sin cambios tras recuperar una migración sintética abortada. Se comprobó igualdad estricta de fuente/recuperación y persistencia tras recargas reales. Captura, restauración y recuperación con recursos precargados funcionaron sin red y sin nuevas solicitudes. Los cuatro destinos sintéticos conservaron esquema v1; no se accedió a datos personales.

AC-022 queda ensayada en este alcance sintético y AC-024 en el procedimiento precargado. Cada futura migración real exige respaldo efectivo del estado real, recuperabilidad y autorización específica. AC-007 y P-010 siguen abiertas; no se declara completo AC-019 ni PWA offline/instalación/actualización. Lint no ejecutado por ausencia de infraestructura; cobertura/E2E general no ejecutados. Persisten advertencias de chunk y Browserslist. Las tres revisiones independientes finalizaron sin hallazgos y el PO aprobó G6 el 2026-12-10 dentro del alcance acordado (evento E18). Sin commits, push, merge ni despliegues.

El cierre documental reutiliza los controles vigentes: se contrastaron las huellas de pruebas, producción y configuración; no se repitieron pruebas/build ni se instanciaron agentes adicionales. La aprobación del PO se registra separada de la procedencia REAL de las ejecuciones y ESTÁTICA de las revisiones. Cierre técnico completado; Git/publicación y cualquier migración real conservan autorización independiente.

El plan histórico de la sección 6 se conserva como antecedente; la autorización específica y el ensayo de interrupción de GT-DATA-01 se documentan en el registro actual.

### Resultado de GT-FIX-01 — 2026-12-10

Rama verificada: `fix/gt-fix-01-historical-exercise-identity`. Baseline y HEAD al comenzar el cierre: `3c33227a935a478e4ecf723000550fd6475fcd59`. El PO aceptó los dos ciclos RED/GREEN y la revisión multiagente de seguimiento favorable, incluidas las 22 pruebas tras la protección defensiva. Autorizó comprobar los resultados, ejecutar el build exclusivamente en una copia temporal aislada, actualizar solo este documento y crear un único commit local condicionado a todos los controles y a la ausencia de bloqueadores. No se instanciaron agentes durante este cierre.

#### Resultado funcional y evidencia anterior aceptada

| Ciclo | Evidencia aceptada por el PO | Alcance |
| --- | --- | --- |
| RED original | 6 FAIL y 9 PASS | Regresiones de asociación histórica por posición |
| GREEN original | 15 PASS | Asociación y actualización por identidad, con caracterización conservada |
| Hallazgo de seguimiento | Sobrescritura colectiva ante IDs duplicados | Una actualización por ID podía sustituir los resultados de varias entradas ambiguas |
| Segundo RED | 2 FAIL y 20 PASS | Duplicados en el historial y en la planificación; edición/guardado sin protección |
| Segundo GREEN | 22 PASS | Protección defensiva que explica la ambigüedad y bloquea edición y guardado |
| Revisión multiagente de seguimiento | Favorable; aceptada por el PO | Evidencia previa aportada; no se repitió ni se instanciaron nuevos revisores |

Estos RED/GREEN anteriores se registran como evidencia aceptada por el PO; no se volvieron a ejecutar versiones anteriores ni se modificaron pruebas para reproducirlos en este cierre.

El incremento productivo se limita a `src/components/workout-session.tsx`: lee y actualiza series por `exerciseId`, añade una entrada con identidad al registrar un ejercicio ausente, conserva los metadatos originales al editar y mantiene entradas históricas sin correspondencia actual, incluso vacías. Los ejercicios presentes sin series mantienen el filtrado existente. Ante IDs duplicados en planificación, historial o estado, presenta una alerta en español y bloquea edición y persistencia; no repara ni fusiona los registros ambiguos.

Los seis casos REG-01 a REG-06 verifican presentación de B en historial parcial A/B, edición dirigida, adición bajo B y A, reordenamiento y lectura/remontaje tras guardar. Los siete casos REG-07 a REG-13 verifican duplicados, nombres y número del día históricos, entradas ausentes con y sin series, retirada de la última serie, contexto mínimo de rutina eliminada y homónimos con IDs distintos. Se conservan las siete caracterizaciones y los dos smoke tests. Las comparaciones estrictas protegen IDs, fecha, contexto y campos de las series, incluidas unidades, ceros, ausencias y `undefined`, dentro de los casos ejecutados. REG-12 construye el contexto equivalente al del llamador; no ejecuta el flujo completo de App.

AUD-01 queda resuelto **dentro de este alcance probado**, con persistencia simulada y remontaje de React. No se declara completa toda AC-008, ni resueltas P-003/P-004, ni reparados datos históricos previamente dañados. El esquema IndexedDB v1, los tipos persistidos, App, logger y store permanecen intactos.

#### Alcance exacto y huellas

Al comenzar, Git mostraba únicamente el componente modificado y dos archivos de pruebas nuevos. Los seis archivos anteriores bajo `tests/` coinciden byte por byte con el baseline. Se registraron las huellas SHA-256 de los ocho archivos antes de los controles y se comprobó que no cambiaron durante las ejecuciones:

| Archivo bajo `tests/` | SHA-256 | Contraste disponible |
| --- | --- | --- |
| `components/workout-session.aud-01.test.tsx` | `3306119c029f629c851610a01b4f9df2fc19f0a72996affd314d78ba069b5523` | Coincide con la huella original del segundo GREEN |
| `components/workout-session.characterization.test.tsx` | `3c01bb3d0e2b1c94eb52b58b9bc0e6c012caaac22d918195144234bb241cc4bd` | Idéntico al baseline |
| `components/workout-session.historical-integrity.test.tsx` | `cacfa0c26bcab012166d12f84ed15f1d3b9dff66d0c66775c37a8ad187a0ffea` | Coincide con la huella original del segundo GREEN |
| `fixtures/workouts.ts` | `58cccc3f1adccc6da09c8d9c08b2bef76a3b56308f672b992cce190462a67375` | Idéntico al baseline |
| `helpers/indexeddb.ts` | `b02d8ac42e35070e44fa78aedb9d8d95600f28551e27c1e04cb44bf464fb6627` | Idéntico al baseline |
| `integration/gym-store.test.ts` | `2346d4474fa843c11f5cecb5c63fb84ae6637dba6e39355c393df20b506b12c8` | Idéntico al baseline |
| `setup.ts` | `ff395827e278f9c8e7a336b711e8a1ee548fdf069efdd8d27df50308aa33ab43` | Idéntico al baseline |
| `smoke.test.tsx` | `7b0798c12d18b9923405146df07627bac352ebb1c6180115bcd98fc42595facc` | Idéntico al baseline |

El componente tiene SHA-256 `f5dbc5edf83187e48ec40dcbedb03b8f7fbedc081b989e404dc85c7f78a5e507`. El cierre se detuvo inicialmente porque faltaba el registro anterior de las huellas de los dos tests nuevos. El PO recuperó ambas del reporte original del GREEN defensivo del 10 de diciembre de 2026, apartado «SHA-256 antes = después». Se ejecutó `sha256sum` sobre las dos rutas y ambas coincidieron exactamente con los valores aportados y con la evidencia de preparación del cierre. También se contrastaron nuevamente las huellas de los ocho archivos de tests y de todos los archivos rastreados previamente verificados: permanecen intactos, excepto la actualización autorizada de este backlog. Queda satisfecha la puerta de trazabilidad y GT-FIX-01 se marca **completado dentro de su alcance**.

Se conservan los resultados de las 22/22 pruebas, ambos typechecks y el build aislado, cuyos logs se contrastaron con la evidencia temporal. No se repiten controles vigentes: el componente, las pruebas, las dependencias declaradas y la configuración verificados no han cambiado.

#### Controles finales ejecutados

Se aplicó `ecc:verification-loop` adaptada al alcance autorizado y a [TESTING_STRATEGY.md](TESTING_STRATEGY.md). Entorno: Node 22.13.0, npm 10.9.2, TypeScript 5.7.3 y Vitest 5.1.2, con dependencias locales existentes. Las ejecuciones npm bloquearon por seccomp la creación de sockets distintos de AF_UNIX y usaron configuración, caché y temporales aislados. No hubo instalaciones ni solicitudes externas.

| Control | Resultado real |
| --- | --- |
| `npm run typecheck` | Código 0; sin diagnósticos |
| `npm run typecheck:tests` | Código 0; sin diagnósticos |
| `npm test` | Código 0; 5/5 archivos y **22/22 pruebas aprobadas**, sin omisiones; duración Vitest 1,46 s |
| `git diff --check` | Código 0 antes y después de la actualización documental |
| `npm run build`, solo en copia aislada | Código 0; Vite 6.4.2, 2413 módulos; PWA 1.2.0; 5 entradas de precache, 806,72 KiB |
| Inspección estática de artefactos PWA | 16 referencias locales resuelven a archivos generados; SW, Workbox, HTML, manifest y assets presentes; base, registro, scope y start_url coherentes con `/gymtracker/` |
| Revisión del incremento | Solo componente y dos tests; sin cambios de dependencias, configuración, perfiles ni esquema; búsqueda estática acotada sin coincidencias de secretos, solicitudes externas, ejecución insegura, `console.log` ni pruebas omitidas |
| Hooks Git | `core.hooksPath` sin configurar; `.git/hooks` solo contiene ejemplos `.sample`, sin hooks activos |
| Diff preparado y `git diff --cached --check` | Diff completo revisado; exactamente las cuatro rutas autorizadas; código 0, sin diagnósticos |

El build se preparó en `/tmp/gt-fix-01-final.08twqzft/project` mediante `git archive` del baseline y superposición exclusiva de los tres archivos del incremento. Se comprobó la igualdad del código con el árbol actual antes de compilar. Se inspeccionaron `package.json`, configuraciones TypeScript/Vite y rutas; `build` ejecuta `tsc -b && vite build`, sin prebuild/postbuild. Se copiaron las dependencias instaladas con archivos independientes: 31.892 archivos verificados por contenido e inode, sin enlaces externos ni archivos compartidos con el repositorio. No se usaron npm ci, scripts de instalación ni directorios modificables compartidos. Los archivos rastreados originales y los dos tests nuevos conservaron sus huellas durante el build y los controles. Los artefactos y `tsconfig.tsbuildinfo` del build se generaron exclusivamente en la copia.

Evidencia temporal: `/tmp/gt-fix-01-final.08twqzft/preparation.json`, `artifacts.json` y `logs/` con comandos, salidas, códigos y comprobación de integridad. Su conservación permanente no está garantizada. Solo este documento se modifica durante el cierre; el componente y los ocho archivos de tests se mantienen sin cambios.

#### Limitaciones, mejoras diferidas y puerta de cierre

- Persistencia y remontaje se verificaron en jsdom con una fábrica fake-indexeddb nueva por prueba y cierre de conexiones; no se accedió a perfiles ni datos personales. No equivalen a recarga real, IndexedDB del navegador ni funcionamiento offline real. No se inició la aplicación.
- No se ejecutaron lint ni cobertura: ESLint carece de binario local y configuración; la estrategia difiere su reparación y no aprueba comandos de cobertura/E2E. Tampoco se verificaron instalación/actualización PWA, apertura en frío, móviles, accesibilidad integral, concurrencia, doble guardado o fallos de almacenamiento.
- Se conservan las advertencias de chunk de más de 500 kB (JS principal 707,60 kB, 206,30 kB gzip) y Browserslist de nueve meses. Inspección PWA: HTML `lang=es`, manifest `lang=en`, ambos iconos de 180×180 frente a 192×192/512×512 declarados, fuera del precache. Los PNG coinciden con `public/` del baseline: hallazgos preexistentes, sin corrección en este alcance.
- Mejoras opcionales diferidas: ampliar regresiones de ambigüedad a sesiones nuevas y cambios de props, validación general de IDs/datos en fronteras y verificaciones con navegador real, cada una con autorización propia. No se amplía ahora la política de identidad/versionado ni se diseñan migraciones o reparación retrospectiva.
- Los criterios funcionales del incremento, los controles autorizados y el contraste de huellas están satisfechos. El cierre incluye exactamente el componente, ambos tests nuevos y este documento, con mensaje autorizado `fix: preserve historical exercise identity and integrity`. Antes del único commit local se comprueban hooks, las cuatro rutas explícitas, el diff preparado completo y `git diff --cached --check`. El nuevo HEAD y el estado final de Git se reportan en la conversación para evitar una referencia circular en este documento.

Esta sección actualiza el estado de GT-FIX-01 respecto de los apartados históricos siguientes, que conservan su fecha y alcance originales. No autoriza iniciar otra tarea, push, merge ni despliegue.

### Resultado de GT-ENG-03 — 2026-12-10

Rama: `test/gt-eng-03-characterization`. Baseline verificado: `737683dd20b679cc151ec891fd19b58b4fc1ea0a`, con árbol limpio antes de crear la rama. El PO autorizó la escritura y ejecución de las pruebas, aceptó los resultados de CHAR-01 a CHAR-07 y las dos smoke tests, y autorizó este cierre documental y un único commit local condicionado a controles satisfactorios. Mensaje autorizado: `test: characterize workout sessions and persistence behavior`. El alcance del commit se limita a `tests/fixtures/workouts.ts`, `tests/integration/gym-store.test.ts`, `tests/components/workout-session.characterization.test.tsx` y este documento. No autoriza push, merge, despliegue ni GT-FIX-01.

Se instanció realmente el subagente nativo `gymtracker_tdd_guide`, tarea `/root/characterization_tests`, bajo coordinación de `/root`. El agente inspeccionó los contratos productivos, escribió y ejecutó las siete pruebas nuevas y conservó las dos smoke tests sin modificarlas. El orquestador revisó los tres archivos, solicitó precondiciones estrictas para demostrar la existencia de los registros antes de actualizar en CHAR-06/07 y revisó el resultado. En el cierre volvió a inspeccionar las expectativas, el aislamiento, las operaciones asíncronas y los contratos reales; no identificó bloqueadores.

| Escenario | Garantía verificada | Archivo y línea | Resultado |
| --- | --- | --- | --- |
| CHAR-01 | Crear una sesión mediante el logger real y leerla desde el store después de desmontar el componente | [workout-session.characterization.test.tsx:24](../tests/components/workout-session.characterization.test.tsx#L24) | PASS |
| CHAR-02 | Una sesión nueva con rutina A/B persiste únicamente B cuando A no tiene series | [workout-session.characterization.test.tsx:71](../tests/components/workout-session.characterization.test.tsx#L71) | PASS |
| CHAR-03 | Guardar intacto un historial completo conserva el registro completo | [workout-session.characterization.test.tsx:112](../tests/components/workout-session.characterization.test.tsx#L112) | PASS |
| CHAR-04 | Guardar intacto un historial parcial B conserva el registro completo | [workout-session.characterization.test.tsx:137](../tests/components/workout-session.characterization.test.tsx#L137) | PASS |
| CHAR-05 | Conservar IDs, fecha, contexto, kg/lbs, duración, ceros y campos opcionales ausentes o `undefined` | [gym-store.test.ts:6](../tests/integration/gym-store.test.ts#L6) | PASS |
| CHAR-06 | Actualizar un registro existente por su mismo ID sin duplicarlo | [gym-store.test.ts:16](../tests/integration/gym-store.test.ts#L16) | PASS |
| CHAR-07 | Actualizar el registro central de tres registros existentes conserva íntegros los otros dos | [gym-store.test.ts:30](../tests/integration/gym-store.test.ts#L30) | PASS |

Se amplió exclusivamente la fixture con `createSyntheticWorkoutDay`, una rutina sintética A/B coherente con los IDs del log existente. `WorkoutSession`, `ExerciseLogger` y las operaciones del store son reales, sin sustituirlos por mocks. Las expectativas se construyen antes de operar: literales independientes para sesiones nuevas y `structuredClone` antes de guardar para históricos y actualizaciones. Las lecturas finales comparan el arreglo completo con `toStrictEqual`. El ID generado de una sesión nueva se comprueba como cadena con contenido no blanco, sin fijar su algoritmo; los IDs históricos y los restantes campos se comparan exactamente.

Se esperan las interacciones con `userEvent`, las escrituras directas y la confirmación `onSaved` antes de leer la persistencia. Se reutiliza el harness de GT-ENG-02: jsdom con `window`, una fábrica `fake-indexeddb` nueva por prueba, cierre de conexiones y restauración de mocks/globals al terminar. Las pruebas de componente fijan únicamente `Date` y la restauran localmente; los temporizadores de interacción y almacenamiento siguen siendo reales. No se abren perfiles del navegador ni bases personales, ni se registran service workers.

#### Ejecución y controles de cierre

La primera ejecución del agente obtuvo código 0 en ambos typechecks, `npm test` (3 archivos y 9 pruebas aprobados; 1,22 s) y `git diff --check`. Después de añadir las precondiciones de CHAR-06/07 repitió `typecheck:tests`, las 9 pruebas (1,07 s) y whitespace: código 0. No hubo fallos funcionales ni de infraestructura; no se inventó un RED para esta caracterización.

El orquestador repitió los controles sobre las pruebas finales, con Node 22.13.0, npm 10.9.2 y las dependencias existentes:

| Comando | Resultado real del cierre |
| --- | --- |
| `npm run typecheck` | Código 0; sin diagnósticos |
| `npm run typecheck:tests` | Código 0; sin diagnósticos |
| `npm test` | Código 0; Vitest 5.1.2; 3/3 archivos y 9/9 pruebas aprobados, sin omisiones; 1,24 s |
| `git diff --check` | Código 0; sin diagnósticos, también tras la actualización documental |

El control de whitespace se repite tras esta actualización y sobre el diff preparado, que incluye los archivos nuevos. Antes del commit se comprueban rama, baseline, lista exacta de cuatro rutas y diff preparado completo. Inspección de hooks: `core.hooksPath` sin configurar y `.git/hooks` contiene solo ejemplos `.sample`, sin hooks activos. No se habilitan ni modifican hooks. El identificador del commit y el estado final de Git se reportan en la conversación después de crearlo, evitando una referencia circular en el propio documento.

Skills utilizadas: `ecc:tdd-workflow` por el orquestador y el agente, `ecc:react-testing` por el agente, y `ecc:verification-loop` por el orquestador durante este cierre. Se adaptaron al alcance autorizado, sin cambios productivos, cobertura obligatoria ni commits automáticos. No se instanciaron nuevos agentes para el cierre documental.

#### Límites y trabajo pendiente

- CHAR-04 protege el guardado sin modificaciones; no acredita asociación visual ni edición correcta de B. AUD-01 permanece pendiente y no se convierte su comportamiento defectuoso en una expectativa válida. GT-FIX-01 no se inició.
- CHAR-03/04 usan metadatos de rutina coincidentes con el historial. No verifican rutina renombrada, reordenada o eliminada, ni preservación de contexto histórico divergente de AUD-02.
- Persistencia verificada en IndexedDB simulada, incluida lectura tras desmontar React en CHAR-01; no equivale a recarga/cierre real del navegador. No se probaron E2E, apertura offline, instalación/actualización PWA, móvil, accesibilidad integral, concurrencia, errores de almacenamiento ni doble guardado.
- No se ejecutaron build, lint, cobertura, instalaciones, migraciones ni solicitudes externas; no se accedió a datos personales. Producción, configuración, dependencias, lockfiles, perfiles de agentes y esquema IndexedDB permanecen sin cambios.
- Se amplía la protección automatizada relacionada con AUD-12 y RF-005/HU-007/AC-008, sin declarar completos AC-001, AC-002, AC-008 ni AC-019. Las evidencias de GT-ENG-02 y el plan histórico siguientes conservan su fecha y alcance originales; sus pendientes de GT-ENG-03 quedan actualizados por esta sección.

### Resultado de GT-ENG-02 — 2026-12-09

Rama: `chore/gt-eng-02-test-infrastructure`. Baseline: `dddecc2c18a064865115df70a6bcb305ce8d463c`. El PO aceptó el ensayo aislado de instalación, tipos, pruebas y build, así como el veredicto favorable de la revisión multiagente. Autorizó el ajuste final, la documentación y un único commit local sujeto a controles satisfactorios. Esto no autoriza GT-ENG-03 ni AUD-01.

Se añadieron seis dependencias de desarrollo fijadas, scripts de pruebas y tipos, configuración Vitest independiente de la PWA, TypeScript estricto para pruebas y dos smoke tests con datos sintéticos. La estructura efectiva y sus límites se documentan en [TESTING_STRATEGY.md](TESTING_STRATEGY.md). No se modificaron producción, esquema IndexedDB, `pnpm-lock.yaml` ni `tsconfig.tsbuildinfo`.

Actualizaciones transitivas aceptadas, verificadas comparando el lockfile con el baseline:

| Dependencia | Anterior | Aceptada |
| --- | --- | --- |
| `@jridgewell/sourcemap-codec` | 1.5.5 | 1.6.0 |
| `picomatch` | 4.0.4 | 4.0.7 |
| `tinyglobby` | 0.2.15 | 0.2.17 |

#### Evidencia conservada y controles finales

El ensayo previo se conserva en `/tmp/gt-eng-02-repro.KCQqDnVU/`: `REPORT.md`, `preparation.json`, `final-state.json`, `artifacts.json` y `logs/`. Es evidencia temporal local, ajena al commit; su conservación permanente no está garantizada. Se resume aquí para mantener el resultado en el repositorio.

Se preparó una copia desde `git archive HEAD` y se superpusieron los ocho archivos del harness con igualdad byte por byte y SHA-256. No se copiaron `node_modules`, datos personales ni perfiles del navegador. Entorno: Node 22.13.0 y npm 10.9.2. La instalación usó configuración y caché aisladas; los controles posteriores bloquearon sockets de red distintos de AF_UNIX. Se verificó que los originales conservaron sus huellas.

| Comando en la copia aislada | Resultado anterior aceptado |
| --- | --- |
| `npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --registry=https://registry.npmjs.org` | Código 0; 630 paquetes; sin scripts de instalación |
| `npm ls --depth=0` | Código 0; sin errores de resolución |
| `npm run typecheck` | Código 0; sin diagnósticos |
| `npm run typecheck:tests` | Código 0; sin diagnósticos |
| `npm test` | Código 0; 1 archivo, 2 pruebas aprobadas |
| `npm run build` | Código 0; Vite 6.4.2, 2413 módulos; PWA 1.2.0, 5 entradas de precache (805.96 KiB) |

Después de ese ensayo cambiaron exclusivamente `tests/smoke.test.tsx`, `docs/ENGINEERING_BACKLOG.md` y el nuevo `docs/TESTING_STRATEGY.md`. Los otros siete archivos del harness conservan las huellas del ensayo. En particular, `package.json`: `472db066ce661c204526f36d2f908698d00eac696e6b3706ff1cf2761f9668b1`; `package-lock.json`: `93d6865f09ac110db632b7e662e60937f65e0ed976f1bd572c3c791d28206459`. No se repitieron instalación ni build, por instrucción del PO.

Controles finales ejecutados en el repositorio con la prueba ajustada: `npm run typecheck` y `npm run typecheck:tests`, ambos código 0 sin diagnósticos; `npm test`, código 0 con 2/2 pruebas y 1/1 archivo aprobados; `git diff --check`, código 0. La revisión del diff preparado y `git diff --cached --check` son controles adicionales previos al commit. No se ejecutaron lint, cobertura ni pruebas de navegador.

#### Revisión y ajuste final

Revisión multiagente previa aceptada por el PO: arquitectura, código y seguridad sin bloqueadores. El orquestador instanció después `gymtracker_tdd_guide` con escritura exclusiva en `tests/smoke.test.tsx`. El agente creó `expectedLog = structuredClone(log)` antes de guardar y mantuvo `toStrictEqual([expectedLog])`. La expectativa independiente conserva IDs, unidades, ceros, campos ausentes y `undefined` explícitos, y evita que una futura mutación del argumento altere también el valor esperado. El agente inspeccionó el aislamiento; no ejecutó controles ni cambió producción. El orquestador revisó el ajuste y ejecutó los controles finales.

Se recuperó del reporte original de `gymtracker_architect` el hallazgo opcional LOW sobre Node: Vitest 5.1.2 requiere `^22.12.0 || ^24.0.0 || >=26.0.0`, mientras el proyecto no declara versión de Node. Un colaborador podría usar un Node admitido por Vite pero incompatible con Vitest. La estrategia documenta ese requisito y el entorno validado, sin modificar `engines`, versiones ni dependencias.

Skills de este cierre: `ecc:verification-loop` por el orquestador, adaptada a los controles autorizados; `ecc:react-testing` por el agente TDD. El ensayo anterior registra `ecc:terminal-ops`; la revisión anterior registra `ecc:react-testing` en revisión de código. No se repitió esa revisión ni se instanciaron nuevos revisores en este cierre.

#### Advertencias y hallazgos pendientes

- npm informó deprecaciones de `whatwg-encoding@3.1.1`, `sourcemap-codec@1.4.8`, `source-map@0.8.0-beta.0` y `glob@11.1.0`. El aviso de glob menciona vulnerabilidades; no se ejecutó auditoría ni se aplicaron reparaciones.
- Vite advirtió un chunk superior a 500 kB: JS principal de 706.98 kB, 206.11 kB gzip. Browserslist informó datos de `caniuse-lite` de nueve meses. Sin actualizaciones.
- Inspección estática del build anterior: HTML `lang=es`, manifest `lang=en`; iconos fuera de las cinco entradas del precache; ambos PNG PWA de 180×180 frente a los tamaños declarados 192×192 y 512×512. Se confirmó que los PNG coinciden con `public/` del baseline: condiciones preexistentes. Quedan pendientes, sin corregir.
- Las 17 referencias inspeccionadas resolvían bajo `/gymtracker/`; existían SW y módulo Workbox, con registro y scope correctos estáticamente. Esto no verifica instalación, actualización, apertura en frío ni funcionamiento offline.
- AUD-12 queda atendido en su parte de infraestructura de pruebas. ESLint sigue diferido como cambio separado. Los smoke tests no completan AC-002, AC-008 ni AC-019; tampoco verifican íntegramente AC-001 ni los flujos de rutinas, sesiones, historial y progreso. GT-ENG-03 y AUD-01 permanecen pendientes de autorización.

### Precisiones históricas para la siguiente tarea

- Seleccionar el conjunto mínimo de dependencias para reproducir AUD-01; diferir herramientas no justificadas para esa tarea.
- Tratar ESLint como cambio separado. Verificar que la comprobación de tipos cubra efectivamente los proyectos referenciados por tsconfig.
- No modificar el esquema de IndexedDB ni código de producción durante la instalación del harness. No afirmar que AC-002, AC-008 o AC-019 están completos por pruebas sintéticas.
- Al redactar el plan original, el gestor y las versiones estaban pendientes. GT-ENG-02 utilizó npm y las versiones registradas arriba; la elección general del gestor sigue pendiente. No actualizar ambos lockfiles ni instalar automáticamente las versiones más recientes.

---

# Plan incremental de ingeniería e integridad de GymTracker

## 1. Resumen ejecutivo

Recomiendo cinco fases independientes: consolidar el baseline documental, introducir pruebas mínimas, corregir AUD-01 mediante TDD, ensayar respaldo y recuperación y preparar el diseño del autoguardado.

La primera corrección aprovechará los identificadores existentes; no necesita cambiar el esquema de IndexedDB. El autoguardado queda en preparación: su implementación exige resolver P-001/P-002, aprobar el diseño concreto y superar AC-022 si afecta el esquema existente.

Se consultó la definición local agents/planner.md de ECC 2.2.3 y se aplicó su perfil de planificación en esta conversación. No se instanció un agente independiente ni se aplicaron skills adicionales. Las skills mencionadas más adelante son recomendaciones futuras.

Verificado mediante lectura: AGENTS.md, los cinco documentos de revisión 2, los tres perfiles TOML, Git y el código relevante. No verificado dinámicamente: defectos, pruebas, build, lint, persistencia, recuperación ni comportamiento PWA. No se accedió a datos personales, se modificaron archivos ni se realizaron solicitudes externas.

## 2. Fase 0: baseline y control de cambios

### Estado encontrado

| Elemento | Estado verificado |
|---|---|
| Rama actual | chore/agentic-development |
| HEAD | a948fd797fcce76d37533744898c4d90b5720e70 |
| main local | Apunta al mismo commit |
| Seguimiento de main | origin/main, según referencias locales; sin consultar el remoto |
| Cambios rastreados | Sin diferencias preparadas ni sin preparar |
| Sin seguimiento | AGENTS.md, docs/ y .codex/ |

Los cinco documentos se identifican como borradores de revisión 2. Sus requisitos propuestos y preguntas pendientes no equivalen a decisiones de implementación aprobadas.

### Revisión de documentación y perfiles

En los nueve archivos revisados no identifiqué credenciales, secretos ni rutas personales absolutas innecesarias. La inspección fue textual; no constituye una garantía exhaustiva de ausencia de secretos.

Los tres perfiles:

- Heredan modelo y permisos; no contienen comandos externos ni rutas ligadas al equipo.
- Limitan expresamente su actuación a revisión estática.
- Distinguen restricciones de comportamiento de controles efectivos del entorno.
- Dependen del descubrimiento nativo de perfiles por Codex y de skills ECC instaladas. Esa compatibilidad debe verificarse en cada entorno; los TOML no crean por sí mismos una barrera de seguridad.

### Commit propuesto

Un único commit, exclusivamente con estos archivos:

AGENTS.md
docs/PRODUCT_VISION.md
docs/REQUIREMENTS.md
docs/BUSINESS_RULES.md
docs/BACKLOG.md
docs/ROADMAP.md
.codex/agents/gymtracker_architect.toml
.codex/agents/gymtracker_code_reviewer.toml
.codex/agents/gymtracker_security_reviewer.toml

Comandos propuestos, no ejecutados, desde la raíz y únicamente después de autorización explícita:

git status --short
git branch --show-current
git rev-parse HEAD
git diff
git diff --cached

git add -- AGENTS.md docs/PRODUCT_VISION.md docs/REQUIREMENTS.md docs/BUSINESS_RULES.md docs/BACKLOG.md docs/ROADMAP.md .codex/agents/gymtracker_architect.toml .codex/agents/gymtracker_code_reviewer.toml .codex/agents/gymtracker_security_reviewer.toml

git diff --cached --check
git diff --cached --name-only
git diff --cached

git commit -m "chore: establish project documentation and agent review profiles"

git show --stat --oneline HEAD
git status --short
git rev-parse main

Antes del commit, comprobar que la lista preparada coincide exactamente con los nueve archivos. Si el estado cambió, revisar las diferencias antes de continuar. Mantener la rama actual para este baseline; no cambiar main, hacer merge, push ni desplegar.

Los perfiles adicionales y cualquier documento nuevo sobre implementación pertenecerán a cambios posteriores. No incluir lockfiles ni tsconfig.tsbuildinfo, que ya está rastreado.

Salida: baseline revisable y aislado, trazable a HU-001, RNF-007 y AC-001.

## 3. Backlog priorizado y dependencias

| Orden | Trabajo | Trazabilidad | Dependencia y entrega |
|---|---|---|---|
| 0 | Baseline documental | HU-001, AC-001 | Aprobación específica del commit |
| 1 | Infraestructura mínima de pruebas | AUD-12; HU-001/HU-002; RNF-007; AC-001/AC-002 | Baseline y autorización de dependencias |
| 2 | Corregir asociación histórica por identidad | AUD-01; RF-005; HU-007; RNF-003; AC-008 | Infraestructura y ciclo RED/GREEN |
| 3 | Ensayar respaldo y recuperación mínimos | AUD-16; RF-006; HU-006; AC-022/AC-024 | Infraestructura; obligatorio antes de afectar el esquema |
| 4 | Especificar protección local | AUD-04/05/06/07; RF-002/003/004; HU-003/004/005 | P-001/P-002 y revisión técnica |
| Posterior | Implementar protección local por incrementos | AC-003 a AC-006 y AC-023 | Plan específico aprobado y AC-022 cuando corresponda |

Secuencia principal:

Baseline → pruebas mínimas → RED AUD-01 → corrección → GREEN → revisión
                    └────→ ensayo sintético AC-022
P-001/P-002 + análisis de alternativas → propuesta concreta de autoguardado
Propuesta aprobada + AC-022 si aplica → futura implementación

La corrección de AUD-01 puede preceder al ensayo AC-022 porque no modifica el esquema. Las decisiones de recuperación no bloquean esta corrección puntual.

### Contraste de los hallazgos con el código

| Hallazgo | Evidencia estática y límite |
|---|---|
| AUD-01 | WorkoutSession filtra ejercicios sin series, inicializa desde el historial filtrado y después lee/escribe por índice de la rutina. Existe una traza concreta de asociación incorrecta. |
| AUD-04 | Las series en curso viven en useState; la persistencia ocurre al pulsar Guardar. No hay recuperación implementada del borrador. |
| AUD-05 | Cada activación de guardado de una sesión nueva puede generar otro ID; no existe bloqueo de operación pendiente ni identidad estable de finalización. La duplicación sigue pendiente de reproducción. |
| AUD-06 | El guardado espera saveWorkoutLog, pero no captura el rechazo ni presenta recuperación del error. No se simularon fallos. |
| AUD-07 | Las rutinas se guardan como un arreglo completo bajo una única clave; no hay control de revisión entre pestañas. Los logs con el mismo ID también pueden sobrescribirse. |
| AUD-12 | No se encontró runner, pruebas automatizadas ni script test. El script lint referencia ESLint sin dependencia/configuración encontrada. |
| AUD-16 | Es una puerta de protección exigida por los documentos, no un incidente reproducido. No se encontró respaldo/restauración implementado. |

## 4. Fase 1: estrategia mínima de testing

### Selección propuesta

| Herramienta | Decisión y justificación |
|---|---|
| Vitest | Incorporar como runner para lógica, componentes y persistencia; adecuado al entorno Vite/TypeScript. |
| React Testing Library | Incorporar para comprobar asociación visible y edición por interacción, sin depender del estado interno de React. |
| jsdom | Incorporar como entorno DOM de las pruebas de componentes. |
| @testing-library/user-event | Incorporar para las interacciones de edición, adición y guardado. |
| fake-indexeddb | Incorporar para integración con el esquema real sin abrir almacenamiento personal. |
| Playwright | Diferir del primer ciclo TDD. Incorporar después, con aprobación propia, para recarga, varias pestañas, navegador real y PWA offline. |
| ESLint | Reparar el control existente en un cambio acotado, sin reformatear ni corregir toda la aplicación. |
| TypeScript | Reutilizar TypeScript 5.7.3 y strict; añadir comprobación explícita de tipos de aplicación y pruebas. |

Dependencias de desarrollo sujetas a autorización:

- Pruebas: vitest, jsdom, @testing-library/react, @testing-library/dom, @testing-library/user-event, fake-indexeddb.
- Lint: eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals.
- Posteriormente: @playwright/test y sus navegadores.

No incorporar cobertura, snapshots masivos ni dependencias de aserciones adicionales inicialmente.

### Compatibilidad pendiente

Antes de instalar:

- Comprobar Node y gestor de paquetes disponibles.
- Elegir versiones compatibles con Vite 6, React 19, TypeScript 5.7 y el Node del proyecto.
- Revisar engines, dependencias pares y resolución del lockfile mediante acceso externo autorizado.
- Resolver cuál será el gestor oficial: existen package-lock.json y pnpm-lock.yaml rastreados. No actualizar ambos ni eliminar uno incidentalmente.
- Verificar soporte de las APIs utilizadas por componentes/Radix en jsdom; añadir únicamente adaptaciones necesarias.

Las versiones exactas y el comando de instalación deben presentarse para aprobación tras esa comprobación. No se propone instalar automáticamente las versiones más recientes.

### Estructura y scripts

Estructura propuesta:

tests/setup/
tests/fixtures/
tests/components/
tests/integration/
tests/backup/
tests/e2e/           # incremento posterior

Usar una configuración Vitest independiente, con alias @ y plugin React, sin registrar PWA ni importar toda la configuración productiva de Vite.

| Script | Comportamiento propuesto |
|---|---|
| test | vitest run |
| test:watch | vitest |
| typecheck | tsc --noEmit |
| typecheck:tests | tsc -p tsconfig.test.json --noEmit |
| lint | Mantener eslint ., con configuración compatible |
| build | Mantener tsc -b && vite build |
| test:e2e | playwright test, cuando se apruebe |

Excluir artefactos generados de lint y revisar los cambios de tsconfig.tsbuildinfo tras futuros builds para evitar incluirlos accidentalmente.

### Aislamiento y tipos de prueba

- Fixtures nuevas, inequívocamente sintéticas; no extraerlas del navegador ni de entrenamientos personales.
- Nueva fábrica IndexedDB en memoria por prueba de integración. Cerrar conexiones y restaurar mocks al terminar.
- Probar el store bajo entorno con window: su ruta sin navegador devuelve valores alternativos y podría producir falsos positivos.
- Para E2E, contextos efímeros, origen local de pruebas y almacenamiento vacío. Nunca usar el perfil habitual del usuario.

Caracterización: documentar comportamientos vigentes que se conservarán: creación manual, filtrado de ejercicios sin series, reutilización del ID al editar y lectura posterior del registro.

Regresión: expresar el comportamiento correcto que el defecto impide. La prueba A/B debe fallar antes del arreglo; no convertir la asociación equivocada en una expectativa válida.

Las pruebas iniciales no permiten declarar AC-002/AC-019 completos. La recarga real, apertura offline, instalación y actualización PWA requieren verificación posterior en navegador.

## 5. Fase 2: TDD específico para AUD-01

### Traza y alcance

En WorkoutSession:

1. initialLog.exercises contiene solamente ejercicios guardados con series.
2. La interfaz recorre day.exercises.
3. loggedSets={exercises[index]?.sets || []} toma resultados de otra posición.
4. updateExerciseSets(index, sets) modifica esa misma posición equivocada.

App.handleEditLog proporciona la rutina actual cuando existe, aunque su orden o contenido difiera del historial.

Archivo candidato de producción: src/components/workout-session.tsx. App, los tipos, el logger y el store son dependencias que deben cubrirse o inspeccionarse; no requieren modificación por defecto.

### RED

Fixture: rutina con A y B, IDs diferentes; registro histórico con solo B, una serie sintética y objetivos que permitan agregar otra.

Antes de modificar producción:

1. Renderizar la edición del registro.
2. Comprobar que A no presenta series y B conserva exactamente la suya.
3. Verificar que la prueba falla por asociación incorrecta, no por configuración o selectores.
4. Registrar el fallo y su causa.

Añadir regresiones diferenciadas:

| Escenario | Resultado exigido |
|---|---|
| Guardar sin cambios | Registro estructuralmente equivalente; mismo ID, fecha, contexto histórico y resultados |
| Editar una serie de B | Solo cambia el campo editado de esa serie de B |
| Añadir una serie a B | B conserva sus series anteriores y recibe la nueva; A sigue vacío |
| Añadir una serie a A | Se crea una entrada para A con su ID; B permanece intacto |
| Reordenar A/B | Los resultados siguen asociados por ID |
| Renombrar la rutina | Guardar intacto no reemplaza metadatos históricos |
| Ejercicio histórico ausente de la rutina actual | Su entrada se conserva al guardar sin cambios |
| Rutina eliminada | El contexto mínimo reconstruido permite conservar el registro |

Comprobar explícitamente id, date, dayId, dayNumber, dayName, exerciseId, exerciseName y todos los campos de las series. Incluir cero, RIR cero, unidad lbs y campos opcionales ausentes. No normalizar valores desconocidos a cero.

### Implementación mínima candidata

- Leer las series mediante exerciseId === exercise.id.
- Actualizar con una función de estado por ID; sustituir únicamente sets en la entrada encontrada.
- Si se agrega una serie a un ejercicio todavía ausente del registro, añadir su entrada con el ID y nombre disponibles.
- Conservar entradas históricas no presentes en la rutina actual.
- Al editar, partir del registro original y reemplazar solo los ejercicios modificados; no reconstruir sus metadatos usando la rutina actual.
- Mantener la creación de sesiones nuevas y el filtrado actual de ejercicios sin series.

No reconstruir toda la edición histórica, introducir snapshots, cambiar el progreso ni reparar registros posiblemente dañados. Tampoco decidir equivalencia por nombre, equipo o modalidad: eso corresponde a P-004. La ampliación del alcance de correcciones y su versionado corresponde a P-003.

### GREEN y REFACTOR

GREEN: las regresiones pasan, la caracterización aprobada se conserva y una integración con fake-indexeddb guarda y vuelve a leer el mismo registro sin cambios ajenos.

REFACTOR: eliminar duplicación local solo si mejora claridad y mantiene las pruebas verdes. No extraer un repositorio genérico ni ampliar la arquitectura.

Esquema: mantener gym-db versión 1, ambos stores y los tipos persistidos. No hay migración prevista.

Esto entrega una parte acotada de RF-005/HU-007/AC-008; no permite declarar resuelto todo AC-008.

## 6. Fase 3: respaldo mínimo y recuperación AC-022

El esquema actual contiene:

- workout-days: clave externa days, cuyo valor es el arreglo de rutinas.
- workout-logs: registros con keyPath: 'id'.

### Procedimiento sintético propuesto

1. Crear una fuente aislada versión 1 con rutinas y logs sintéticos: sesiones parciales, varios ejercicios, unidades distintas, valores cero, campos ausentes y referencias a planificación eliminada.
2. Leer ambos stores en una única transacción de lectura para obtener una copia coherente.
3. Generar un respaldo independiente con versión de formato, versión de esquema, claves y valores. Preservar ausencia de campos y valores opcionales; no confiar en una conversión JSON que pierda información sin comprobarlo.
4. Validar el archivo antes de restaurar. Rechazar formato incompatible, claves duplicadas o contenido inválido antes de escribir.
5. Conservar la copia original y su huella de integridad. Trabajar únicamente con una copia derivada.
6. Restaurar en otro destino vacío y aislado, con esquema versión 1. Escribir ambos stores en una transacción y esperar su confirmación.
7. Cerrar, reabrir y comparar la fuente sintética con el destino.
8. Ante fallo, abandonar el destino fallido y repetir en otro vacío desde la copia intacta.

### Comprobaciones

- Igualdad de valores, claves, tipos, orden de arreglos y presencia/ausencia de campos.
- Conservación de todos los IDs y relaciones dayId/exerciseId.
- Mismos conteos y ninguna sesión adicional.
- Referencias históricas ya huérfanas conservadas, sin inventar planificación.
- Fuente y respaldo original sin modificaciones.
- Restauración rechazada en destino no vacío: no resolver combinación/reemplazo de P-010.

Para cubrir el fallo de evolución exigido por AC-022, planificar un ensayo posterior de interrupción de una migración simulada exclusivamente sobre una copia desechable y recuperación en otro destino vacío. No ejecutar esa simulación en esta tarea.

Distinción esencial: un ensayo sintético valida el procedimiento; no respalda datos personales. Una futura migración real necesitará autorización específica para acceder a esos datos, respaldo efectivo independiente del estado real, comprobación de recuperabilidad y plan de retorno antes de ejecutarse.

No implementar aún la interfaz general de exportación/restauración de AC-007.

## 7. Fase 4: preparación del autoguardado

### Alternativas que deben compararse

| Alternativa incremental | Ventaja | Coste o límite |
|---|---|---|
| Borradores en un store adicional de la misma base | Posibilidad de finalizar con una transacción que abarque borrador e historial | Exige evolución del esquema y puerta AC-022 |
| Borradores en una base IndexedDB separada | Aísla el nuevo almacenamiento del esquema histórico | Finalización entre bases sin transacción común; recuperación más compleja |
| Sobre versionado en un almacén existente | Puede reducir cambios físicos de esquema | Mezcla conceptos y obliga a adaptar lectores; también puede afectar compatibilidad |

No seleccionar todavía una alternativa. Comparar complejidad, atomicidad, recuperación, compatibilidad y comportamiento entre pestañas antes de recomendar un diseño.

### Contrato de comportamiento que debe preparar el diseño

| Requisito | Comportamiento y prueba futura |
|---|---|
| RF-002, RNF-002 | Cada cambio provoca un intento de persistencia; mostrar pendiente, confirmado o error por versión |
| RF-003, RNF-003 | Recuperar exactamente la última versión confirmada tras reabrir |
| RF-004 | Finalización repetible sin crear otra sesión ni perder la única copia confirmada |
| RNF-005 | Error visible, estado recuperable en memoria y reintento sin duplicar efectos |

El diseño deberá prever:

- Identidad estable de la operación/sesión, sin generar un nuevo ID en cada reintento.
- Revisiones que impidan que una escritura antigua sustituya una más reciente confirmada.
- Fallos de cuota, aborto, cierre y respuestas retrasadas; éxito solo después de confirmación transaccional.
- Finalización atómica cuando sea posible o protocolo recuperable cuando no lo sea.
- Dos pestañas: detectar escritura obsoleta y conservar cambios recuperables; no aceptar sobrescritura silenciosa. La conciliación definitiva requerirá una política explícita.
- Ninguna dependencia obligatoria de red y ninguna garantía de recuperar cambios nunca confirmados.

Trazabilidad: AUD-04/05/06/07, HU-003/004/005, AC-003/004/005/006/023.

### Decisiones del PO antes de implementar

- P-001: una o varias sesiones pendientes; comportamiento de selección, recuperación y descarte.
- P-002: qué constituye finalizar; admisión de sesiones vacías o parciales.

Estas preguntas permanecen abiertas. No bloquean elaborar este plan ni corregir AUD-01, pero sí completar la especificación de recuperación y finalización.

## 8. Equipo de implementación y coordinación

Perfiles nativos propuestos, sin crear TOML ni asumir que ya estén registrados:

| Perfil | Responsabilidad y entrega | Skills ECC recomendadas | Permisos y límites |
|---|---|---|---|
| gymtracker_planner | Plan, dependencias, trazabilidad, decisiones y criterios; entrega revisable sin cerrar preguntas del PO | change-impact, intent-driven-development | Lectura local; sin mutaciones, ejecución ni delegación autónoma |
| gymtracker_tdd_guide | Diseñar y escribir pruebas autorizadas; demostrar RED y entregar escenarios a desarrollo | tdd-workflow, react-testing | Escritura solo en pruebas asignadas; ejecución aislada autorizada; sin modificar producción |
| gymtracker_developer | Implementación mínima, GREEN, refactor acotado y reporte del diff | react-patterns, typescript-patterns, error-handling | Escritura solo en archivos asignados; sin decisiones de producto, migraciones ni cambios de dependencias implícitos |

Antes de redactarlos: inspeccionar las definiciones locales correspondientes de ECC y leer los SKILL.md que realmente se vayan a utilizar. Los permisos efectivos deberán venir del entorno; las instrucciones del perfil no los sustituyen.

Los tres revisores existentes mantienen su carácter estático. No deben ejecutar pruebas ni actuar como desarrolladores.

### Paralelismo y propiedad

- Tras estabilizar el harness, pueden avanzar en paralelo las pruebas AUD-01 y el procedimiento sintético de respaldo, con archivos exclusivos.
- La preparación de alternativas de autoguardado puede hacerse en paralelo como análisis de lectura.
- Un único responsable modifica configuración, scripts y lockfile.
- Secuencia obligatoria para AUD-01: pruebas → RED demostrado → cambio productivo → GREEN → revisión.
- Durante la corrección, el guía entrega las pruebas y cede su escritura; el desarrollador es el único escritor del componente.
- Revisiones de arquitectura, calidad y seguridad pueden ejecutarse en paralelo sobre un diff estable, sin escritores concurrentes.
- El Tech Lead integra evidencias y solicita las aprobaciones; ningún subagente autoriza integración.

## 9. Aprobaciones humanas, Definition of Done y riesgos

### Puertas de aprobación

1. Fase 0: aprobar los nueve archivos y autorizar expresamente el commit.
2. Fase 1: aprobar gestor, versiones concretas, instalaciones, acceso externo necesario y ejecución de controles.
3. Fase 2: aprobar alcance TDD y modificación puntual de AUD-01.
4. Fase 3: aprobar implementación y ejecución del ensayo sintético; cualquier acceso personal o migración requerirá otra autorización.
5. Fase 4: aprobar únicamente la preparación del diseño. La implementación futura requerirá resolver P-001/P-002 y aprobar la propuesta concreta.
6. Crear perfiles, instanciar agentes, commit, push, merge y despliegue conservan sus autorizaciones independientes.

Se proponen ramas dedicadas para infraestructura, AUD-01 y respaldo, partiendo del baseline aprobado. main permanecerá intacta hasta una integración expresamente autorizada.

### Definition of Done por incremento

- Alcance y criterios aprobados, con trazabilidad AUD/RF/RNF/HU/AC.
- Diff pequeño, revisado y sin cambios ajenos ni datos personales.
- AUD-01 con evidencia RED previa y GREEN posterior; IDs y campos ajenos preservados.
- Pruebas pertinentes, tipos, lint y build ejecutados cuando se autoricen; resultados reales registrados.
- Controles preexistentes fallidos documentados y tratados explícitamente, sin presentarlos como superados.
- AC-022 con recuperación sintética comprobada y copia original intacta antes de afectar el esquema.
- Documentación actualizada cuando corresponda, distinguiendo capacidades entregadas de pendientes.
- Regresión de navegador/PWA reportada por separado; no declarar AC-002/AC-019 completos con pruebas en memoria.
- Ningún commit, merge o despliegue sin su autorización.

### Riesgos y verificaciones pendientes

- Ningún hallazgo se reprodujo dinámicamente; siguen pendientes su frecuencia e impacto real.
- fake-indexeddb no demuestra comportamiento real ante cuota, durabilidad, concurrencia ni service workers.
- El esquema histórico no conserva toda la planificación; no permite reconstruir contexto inexistente.
- AUD-01 no reparará automáticamente registros que ya pudieran estar alterados.
- Las pruebas con nombres repetidos y rutinas reordenadas deben confirmar que no se introduce asociación por nombre.
- Compatibilidad de herramientas, gestor oficial y versiones exactas siguen pendientes de comprobación.
- P-003/P-004 siguen condicionando una evolución histórica más amplia; P-011/P-012 condicionan soporte y rendimiento.
- Express, MongoDB, cuentas, sincronización, hooks y nuevas dependencias remotas quedan fuera de estos incrementos.

Aprobación solicitada: autorizar la fase 0 con el alcance y los comandos indicados. Las fases restantes se someterán a aprobación independiente antes de ejecutarse, conforme a AGENTS.md.
