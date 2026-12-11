# Evidence — WORKFLOW-V1-1 / 20261210-01

## Contract / G0–G1

- Objetivo: CLI local de lectura manifest/compare/scope/control y workflow v1.1.
  WORKFLOW-V1-1 es mantenimiento; sin relación inventada con GT/AUD/RF/RNF/HU/AC.
- Autorización: petición explícita del PO en esta sesión, baseline
  `5b2a539150eb0c56f6424d145d476fc88cf09ac6`, fases 1–5; detener en G6.
- HEAD inicial coincide con baseline. Árbol/índice/no rastreados inicialmente vacíos.
  Rama inicial feat/gt-data-01-backup-recovery; rama autorizada creada:
  chore/gymtracker-workflow-v1-1. Primer intento de rama bloqueado por sandbox;
  segundo con escalación nativa autorizada PASS. Bloqueador resuelto, 2/2 intentos.
- Únicas rutas escribibles: siete de la skill (SKILL.md; references/quality-gates.md,
  evidence-template.md, handoff-template.md, automation.md; scripts/workflow-tools.mjs,
  workflow-tools.test.mjs), docs/AGENT_WORKFLOW.md y este registro.
- Orquestador /root: único escritor de las nueve rutas y recursos temporales.
  Pruebas y CLI se editan en fases serializadas; pruebas congeladas durante GREEN.
  Revisión independiente nativa de código y seguridad tras snapshot estable;
  sin planner ni developer/TDD adicional por proporcionalidad. Sin cambios en
  arquitectura/datos/PWA, no se requiere arquitecto.
- Contratos previos: references/automation.md. Inspeccionados AGENTS.md, skill y
  referencias v1, guía, TESTING_STRATEGY y vínculos pertinentes del backlog/auditoría/
  requisitos/reglas. La retrospectiva no existe como archivo local: se conserva la
  autorización y diseño delimitado por la petición del PO, sin inventar antecedentes.
- Plan: contratos → infraestructura mínima de entrada → RED/GREEN manifest/compare
  → RED/GREEN scope/control → referencias/reanudación/handoffs → revisión y controles
  finales → G6 pendiente. El esqueleto solo habilita entrada/salida JSON y rechazo
  de operaciones ausentes; no implementa comportamiento objetivo antes del RED.
- Criterios: inventario HEAD/índice/no rastreados completo y hashes; diferencias de
  contenido/altas/bajas/preparados; alcance exacto y preservación ajena; rechazo de
  manipulación/rutas/symlinks/estados; comandos inertes; identidad de recursos;
  sin escrituras CLI ni alteración de historia; docs/gates y revisión independiente.
- Controles autorizados: node:test con Git temporal sintético (mutaciones solo del
  harness), node --check, SHA-256, inspección/diff/estado Git sin diff externo.
  No instalaciones/red/hooks, app, suite funcional, build, Chromium, typechecks
  ajenos a .mjs, perfiles, producción o evidencias históricas.
- Entorno REAL: Node v22.13.0; Git local (versión registrada en salida de preparación).
  CLI usa solo módulos estándar; no depende del runner de la app.
- Presupuesto: máximo dos intentos por bloqueador, acumulado por identidad entre
  fases/agentes; RED esperado es evidencia, no intento de reparación fallido.
- G0 y G1 satisfechos: autorización vigente explícita; disponibilidad técnica de
  cada fase aún se comprueba antes de ejecutarla. Cierre/commit/push/merge/deploy
  no autorizados. Evidencias históricas solo lectura.

## Events (append-only)

### E01 — preparación y contratos (REAL/ESTÁTICA)

- Baseline/rama/estado leídos, rama creada; contratos persistidos antes de implementar.
- G0/G1 satisfechos. Próximo paso permitido: harness Node y RED manifest/compare.
- El registro es el único artefacto persistente de ejecución autorizado; /tmp es
  auxiliar y nunca sustituye huellas históricas. No se reconstruyen evidencias.

### E02 — infraestructura / bloqueo y RED ciclo A

- Directorio scripts bloqueado por sandbox (mkdir y creación de padres con patch);
  una resolución mediante mkdir escalado autorizado PASS. Sin ampliación de rutas.
- Primer node --test exit1 sin diagnóstico causal; diagnóstico directo con node
  identificó spawnSync Node EPERM del sandbox. Es infraestructura REAL/FAIL, no RED.
  Resolución 1/2: mismo node --test escalado con permiso nativo, PASS de infraestructura.
- REAL: `node --test .agents/skills/gymtracker-tdd-workflow/scripts/workflow-tools.test.mjs`,
  cwd raíz, Node22.13.0/Git2.43.0, repositorios mkdtemp sintéticos bajo /tmp,
  exit1, 8 casos: 2 PASS / 6 FAIL / 0 omitidos. Causal: CLI ejecutable devuelve
  OPERATION_UNAVAILABLE, esperado manifest válido/exit0, observado exit2. No fallo
  de módulo, sintaxis, fixture, Git ni setup. Infraestructura JSON disponible;
  manifest/compare aún ausentes. Rechazos generales ya PASS no acreditan funciones.
- Pruebas/fixtures/setup (único archivo autocontenido), SHA-256 congelado A:
  `scripts/workflow-tools.test.mjs` =
  `1f028f94aceedcbbf9501e5b949216ebcb2b02e71d045e77eb0c578976dee6d5`.
- CLI infraestructura antes de GREEN:
  `081cdc243d29426aa4e9269645bef7c17ba3f42906c26bf5a12e5b32793e9260`.
  Contrato automation.md: `a84e84d75889b7f109d7c7971dd75df42efdd4c1656c3d1b739a607babdbf7f1`.
- G2 ciclo A satisfecho; /root libera escritura de pruebas y asume exclusivamente
  implementación CLI manifest/compare. Repetir mismo comando y conservar manifiesto A.
  Fuentes históricas intactas. GREEN pendiente, sin autorización de cierre.

### E03 — GREEN ciclo A / G3

- REAL mismo comando node --test (permiso nativo por restricción de subprocesos),
  exit0: 8/8 PASS, 0 omitidos/cancelados. Hash de pruebas A idéntico al E02.
- CLI GREEN A SHA-256:
  `e3099bceffc25b149fcbae77a8aa8fc3dca67a2730e155454e508f029c7b0a04`.
- G3 ciclo A satisfecho; metadatos/bytes de repositorios sintéticos antes/después
  incluidos en pruebas, sin escrituras CLI ni ejecución de fsmonitor hostil.
- Nuevo ciclo B aprobado por petición original: /root libera producción y amplía
  solo archivo de pruebas para scope/control, conservando ocho casos A. G2 B pendiente.

### E04 — RED ciclo B / G2

- REAL mismo node --test, exit1: 14 casos, 9 PASS / 5 FAIL, 0 omitidos.
  Regresión A 8/8 PASS. Causal scope/control: INVALID_OPERATION/exit2 frente a
  comparaciones/validaciones válidas esperadas con exit0/1. CLI A sin modificar.
- Manifiesto congelado B (todo test/helper/fixture/setup autocontenido):
  `scripts/workflow-tools.test.mjs` SHA-256
  `cc16401ef26b7725616824c89f8e6b563e82c26f3582217046bb93b6e64b4a64`.
  Producción al RED B = GREEN A `e3099bceffc25b149fcbae77a8aa8fc3dca67a2730e155454e508f029c7b0a04`.
- G2 B satisfecho. /root congela pruebas y asume CLI exclusivamente para GREEN B.
  Objetivo: mismo comando, todos14 PASS, sin comandos de control ejecutados.

### E05 — GREEN ciclo B / autoinspección

- REAL mismo node --test exit0: 14/14 PASS, 0 omitidos. Pruebas B hash intacto.
  CLI GREEN B: `3f591bb2add5e5a7a3b2c690d791f8c49cae78d95b878c44fd2b6aad31baca6e`.
  G3 B satisfecho; sin refactor adicional por falta de beneficio concreto.
- Autoinspección: dos brechas requieren feedback antes de revisión independiente:
  VALIDATION-01 coerción de tipos regex (arrays de un hash/OID); SYMLINK-01 Git
  puede seguir un index simbólico aunque el worktree se valide. G4 suspendido.
  Pruebas B preservadas como histórico; se amplía solo archivo TDD con reproducers.
  Presupuesto de cada hallazgo: 0/2 intentos de corrección; siguiente acción RED C.

### E06 — RED ciclo C / G2

- REAL node --test exit1: 17 casos, 15 PASS / 2 FAIL, 0 omitidos. Reproducers:
  array en sha256 aceptado con exit0 (esperado2); index simbólico aceptado con
  manifest/exit0 (esperado2). Ambos atribuibles al GREEN B; sin errores de setup.
- Pruebas C congeladas: `9aff96d0e076cfc0075a6eb9f8e369a4f37170649f6e1bdc347d7d399c142a6e`.
  CLI al RED sigue GREEN B. G2 C satisfecho; corrección mínima de tipos y rechazo
  de symlinks/especiales de metadatos Git. Intento 1/2 por hallazgo autorizado.

### E07 — GREEN C e integración documental

- REAL node --test exit0, 17/17 PASS, 0 omitidos/cancelados. Hash pruebas C intacto.
  CLI `cccd210788655adcedb37a79a91a153c7e6c9f86ab8902706b73ffb019f5b369`.
  VALIDATION-01 y SYMLINK-01 resueltos en intento1/2 cada uno; G3 C satisfecho.
- Integrados contratos, G0–G6, autorización vs disponibilidad técnica, reanudación,
  huellas perdidas, recursos y handoffs compactos. Únicamente rutas autorizadas.
- No refactor posterior: estructura suficiente para cuatro operaciones, sin
  beneficio justificado de una abstracción nueva. G4 pendiente revisión independiente.
- Se detendrán escritores sobre las ocho rutas de implementación/documentación
  durante revisiones; registro solo se anexará tras ambas entregas. Revisores
  estáticos nativos código/seguridad, sin controles ni escritura, snapshot E08.

### E08 — snapshot de revisión y handoff compacto

Baseline/HEAD sin cambios: 5b2a539150eb0c56f6424d145d476fc88cf09ac6; rama chore/gymtracker-workflow-v1-1.
Autorización: petición PO original. G3 C listo; G4 en revisión. Orquestador libera
escrituras durante ambas revisiones. Ambos perfiles TOML leídos antes del despacho.
Revisores: ninguna ruta/recurso escribible; solo lecturas locales y Git sin mutar.
Entregar hallazgos concretos/contrato/ruta/línea/impacto/escenario, límites y veredicto.
No pruebas, builds, scanners, red, instalaciones ni delegación. Sin planner repetido.
Registro único escritor /root. Propiedad histórica C de pruebas sigue congelada.
Presupuesto hallazgos anteriores: 1/2 usados cada uno; nuevos: hasta2 por identidad.

| Ruta (relativa a skill salvo docs) | SHA-256 E08 |
| --- | --- |
| SKILL.md | b17f214ec59242abd0b2e8aa19e194ab03c61c4ccce5744f825b2b4a2fb5db65 |
| references/automation.md | f075d43f51df115463beb5ce2e8bb7eab684062f86d77254dc3d90b107cd0049 |
| references/evidence-template.md | dba6feb24fc4a933f65aca9fa620427e13d1f0bb7cdf2d7d6b1653cdf47a01b2 |
| references/handoff-template.md | 4af38b2ee3cf1c6a15a8907eb2dfc7d02321a31ef49876b616dcc3b31af783ff |
| references/quality-gates.md | 4b28e3f834bc7cb66fb7430ad2c32da88c8fa580a8e09d030359e1154818b00e |
| scripts/workflow-tools.mjs | cccd210788655adcedb37a79a91a153c7e6c9f86ab8902706b73ffb019f5b369 |
| scripts/workflow-tools.test.mjs | 9aff96d0e076cfc0075a6eb9f8e369a4f37170649f6e1bdc347d7d399c142a6e |
| docs/AGENT_WORKFLOW.md | f969abc9e241418abd5fa370473a88eb6fb87b1122dcc90cbd8db049ebe2f4d2 |

Este registro no es entrada de ejecución congelada; sus anexos se revisan aparte.
No se usa un snapshot modificado para sustituir pruebas/contratos del RED.

### E09 — entregas independientes E08 / G4 bloqueado

- Instancias nativas reales: `/root/workflow_code_review`, perfil
  gymtracker_code_reviewer; `/root/workflow_security_review`, perfil
  gymtracker_security_reviewer. Ambas finalizaron, huellas E08 comprobadas,
  sin escrituras, ejecuciones ni delegación. Skill usada: gymtracker-tdd-workflow;
  sin ECC adicional. Sus dictámenes son ESTÁTICOS, no tests PASS.
- Código HIGH REMOTE-01 y seguridad MEDIUM SEC-01 identifican el mismo bloqueo:
  Git ls-tree puede realizar lazy fetch/ejecutar transporte de partial clone y
  escribir objetos. Fuente local documentada Git RelNotes2.20.0:484–490 y2.25.1:12–14.
  Se unifican como REMOTE-01 (no reiniciar presupuesto por revisor).
- Código LOW ROOT-01: trimEnd elimina espacios finales legítimos de root.
- Cobertura: el caso llamado conflicts no crea stages en conflicto; añadir caso
  real y corregir título. Riesgos documentados: autenticidad, carreras y memoria.
- G4 bloqueado. Revisores liberan snapshot; /root retoma solo TDD/docs para RED D,
  sin producción antes del reproducer. REMOTE-01/ROOT-01:0/2 correcciones usadas.
- Mitigación a verificar: rechazar promisor/partialclone (incluye config includes
  y packs .promisor) antes de árboles, lectura Git config fija sin imprimir valores;
  GIT_ALLOW_PROTOCOL vacío, GIT_NO_LAZY_FETCH complementario sin confiar en Git2.43.
  Sin red real: reproducer de helper ext local marcador con árbol sintético ausente.

### E10 — RED D / G2 feedback de revisión

- REAL mismo node --test exit1: 21 casos,18 PASS/3 FAIL,0 omitidos. Sin red real.
  Árbol ausente+promisor ejecutó helper ext local marcador (true vs esperadofalse);
  config promisor incluida fue aceptada exit0 vs esperado2; root con espacio final
  falló INVALID_ROOT/exit2 vs esperado0. Reproducción causal de ambos hallazgos.
- Caso real de índice en conflicto PASS; título antiguo corregido sin alterar
  aserciones. Ocho casos A y seis B originales conservados.
- Pruebas D congeladas SHA-256 `6fb605c742553ffcbc719fcbf7ab59ebb59d743a0addb5cfa0cbc86f3f411f0b`.
  CLI al RED = E08 cccd2107…f5b369. Contrato previo ampliado automation.md:
  `fc609463c1439128cd7e367859e15a8369e8b5cc190f7f852cba2137db0ac63a`.
- G2 D satisfecho. /root libera TDD y asume CLI. Intento1/2 para REMOTE-01 y ROOT-01.
  G4 continúa bloqueado hasta GREEN y revisión independiente del delta.

### E11 — 2026-12-11T00:58:01Z / GREEN D y snapshot de delta

- Fecha local America/Mexico_City: 2026-12-10. Eventos previos de esta ejecución
  ocurrieron en esa fecha local; no se reconstruyen horas exactas no registradas.
- REAL mismo node --test exit0:21/21 PASS,0 omitidos/cancelados. Pruebas D hash
  `6fb605c742553ffcbc719fcbf7ab59ebb59d743a0addb5cfa0cbc86f3f411f0b`, intacto.
  CLI `c56064f3f608f6544e878b18f33e66f50a9973e8c279707182c0ea3a11b6558e`.
  automation.md `fc609463c1439128cd7e367859e15a8369e8b5cc190f7f852cba2137db0ac63a`.
  Las otras cinco rutas conservan hashes E08. Registro evolutivo excluido por
  propósito; se revisa su delta aparte sin afirmar igualdad con eventos anteriores.
- REMOTE-01/SEC-01 resuelto técnicamente en intento1/2: sin marcador ni cambios
  de disco sintético; includes/promisor markers rechazados. ROOT-01 intento1/2,
  raíz con espacio final conservada. Cobertura de stages de conflicto añadida PASS.
- G3 D satisfecho; G4 pendiente revisión del delta por mismos revisores, sin
  escrituras/controles de su parte. Snapshot E11 estable: /root suspende todas
  escrituras hasta ambas entregas. No se repite revisión de rutas E08 idénticas.
- Controles estáticos E08 adicionales REAL/PASS: node --check de ambos .mjs,
  comprobación Python de exactamente9 rutas autorizadas/índice limpio/enlaces
  Markdown locales/whitespace y diff completo de rastreados. Sintaxis y lectura
  de nuevos archivos se revalidarán por cambios D; controles app no pertinentes.

### E12 — revisión independiente del delta / G4 satisfecho

- `/root/workflow_code_review`: ESTÁTICA, E08→E11 comprobado, sin nuevos bloqueadores;
  REMOTE-01 y ROOT-01 resueltos, cobertura de conflicto atendida. Partes E08 intactas
  conservan revisión. Sin controles ni escrituras. Snapshot liberado.
- `/root/workflow_security_review`: ESTÁTICA, SEC-01/REMOTE-01 resuelto sin depender
  de GIT_NO_LAZY_FETCH; sin nuevos bloqueadores; snapshot liberado, sin controles
  ni escrituras. No certifica seguridad absoluta ni aprueba gates.
- Orquestador acepta resolución en intento1/2 de cada hallazgo y satisface G4.
  Revisiones recibidas contrastadas con E11 y hashes; 21/21 PASS de E11 vigentes.
- Revisión propia del diff/nuevos archivos: dos correcciones puramente editoriales
  en automation.md tras entregas: eliminar «operaciones fijas» duplicado y aclarar
  que command se valida como dato (no se promete devolverlo en salida). No cambian
  esquema, efectos, contratos de código ni pruebas; no se invalidan ejecuciones ni
  revisiones técnicas E08/E11. Solo se invalida hash documental para contraste final.
- /root retoma exclusivamente este registro/documentación. G5 pendiente de
  comprobación estática final, matriz y alcance. Sin necesidad de refactor.

## Matriz de aceptación para G5

| Criterio | Evidencia / control | Procedencia | Estado / límites |
| --- | --- | --- | --- |
| Contratos antes de implementar, cuatro operaciones | E01/E02, E04, E09/E10; automation.md | ESTÁTICA + REAL | PASS; sin certificación semántica/gates |
| manifest/compare por TDD | E02 RED6 / E03 GREEN8; regresión E11 | REAL | PASS; HEAD/índice/worktree/no rastreados no ignorados |
| scope/control por TDD | E04 RED5 / E05 GREEN14; E11 | REAL | PASS; rutas exactas y estados estructurales |
| Manipulación de rutas/manifiestos/alcance | Casos4/5/7/10/13/15/16/17/21, E11 | REAL | PASS; rechazo de esquemas, symlinks, stages, gitlinks |
| Comandos hostiles inertes y Git limitado | Casos6/8/14/18/19, E11; ambas revisiones | REAL + ESTÁTICA | PASS; partial clones excluidos, no red en pruebas |
| Sin escrituras CLI e historia sintética preservada | Snapshots contenidos/modos/mtime, casos6/8/14/18, E11 | REAL | PASS; atime del SO no se usa como escritura de aplicación |
| Conservación de modificaciones ajenas | Casos2/9/10, E11 | REAL | PASS; CLI nunca restaura ni prepara |
| Recursos/reanudación/handoff/gates | Casos11/12/14, contratos, E08/E11 revisados | REAL + ESTÁTICA | PASS; identidad semántica se concilia fuera de CLI, sin terminación |
| Pruebas congeladas en cada GREEN | E02→E03,A; E04→E05,B; E06→E07,C; E10→E11,D | REAL | PASS; cambios TDD entre ciclos explícitos, sin huellas reconstruidas |
| Revisión independiente proporcional | E09 y E12, dos perfiles nativos reales | ESTÁTICA | PASS; sin bloqueadores pendientes, no acredita ejecución |
| Alcance/doc/huellas finales y sintaxis | E13 pendiente | PENDIENTE | Debe completarse antes de G5 |
| Cierre G6 | Decisión explícita PO pendiente | PENDIENTE | DETENIDO en G6 tras G5; no concede Git/publicación |

## Integridad de pruebas por ciclo

Un único archivo autocontenido `scripts/workflow-tools.test.mjs`: incluye todos
los fixtures/helpers/setup/runner inputs de esta CLI; módulos estándar y Node22.13.0,
Git2.43.0. No depende de package.json, lockfiles ni configuración de la aplicación.
La suite funcional de GymTracker está fuera del control y del alcance de escritura;
su preservación se comprueba por diff del baseline, sin ejecutar sus tests.

| Ciclo | SHA-256 congelado antes de GREEN | Tras GREEN | Cambio siguiente |
| --- | --- | --- | --- |
| A | 1f028f94aceedcbbf9501e5b949216ebcb2b02e71d045e77eb0c578976dee6d5 | idéntico E03 | B añade scope/control autorizado |
| B | cc16401ef26b7725616824c89f8e6b563e82c26f3582217046bb93b6e64b4a64 | idéntico E05 | C añade reproducers tipos/metadatos |
| C | 9aff96d0e076cfc0075a6eb9f8e369a4f37170649f6e1bdc347d7d399c142a6e | idéntico E07 | D añade seguridad/root/conflicto y corrige título |
| D | 6fb605c742553ffcbc719fcbf7ab59ebb59d743a0addb5cfa0cbc86f3f411f0b | idéntico E11 | congelado final |

## Presupuesto, recursos y límites

- Bloqueos del sandbox: rama resuelta con permiso nativo (dos invocaciones);
  directorio scripts y subprocesos Node resueltos con una escalación autorizada
  cada uno. Diagnósticos/errores de setup no fueron RED. Sin bypass de restricciones.
- VALIDATION-01, SYMLINK-01, REMOTE-01/SEC-01 y ROOT-01: cada uno resuelto con un
  intento de corrección de dos; sin reset por cambiar ciclo/revisor. Sin abiertos.
- Fixtures exclusivamente sintéticos en /tmp/workflow-v1-1-* con dueño node:test;
  harness crea/modifica/commitea Git únicamente en esos repositorios y los elimina
  en teardown. CLI solo lectura incluso ahí; no se hacen commits en GymTracker.
- Sin recursos persistentes iniciados: tests/CLI síncronos terminados; dos agentes
  nativos finalizaron/liberaron propiedad. No servidores, perfiles ni procesos a
  terminar. No se inspeccionaron ni tocaron recursos de tareas anteriores.
- Límites: inventario no incluye ignorados nuevos/directorios vacíos, dependencias
  externas ni entorno; hashes no autentican autoría. Se exige captura sin escritores;
  no hay snapshot atómico ante adversario concurrente. Lectura completa de archivos
  y recorrido .git puede consumir memoria/tiempo en repositorios grandes; no se
  ensayó estrés ni compatibilidad de otras plataformas (paths/Git POSIX).
- Skill usada por orquestador y revisores: gymtracker-tdd-workflow. Solo agentes
  nativos código y seguridad; sin planificación adicional ni ECC adicional aplicado.
- NO APLICA: build, Chromium, suite funcional, tipos TS, lint de app, datos/offline/PWA.
  No fueron ejecutados por no verse afectados ni requeridos por este incremento.
  No instalaciones, hooks, dependencias, operaciones externas, cambios de perfiles,
  AGENTS.md, producción ni evidencias históricas. G6 y operaciones Git no aprobados.

### E13 — 2026-12-11T01:14:33Z / G5 satisfecho, detención en G6

- REAL/PASS `node --check` sobre scripts/workflow-tools.mjs y
  scripts/workflow-tools.test.mjs, ambos exit0 sobre entradas E11 sin cambios.
- REAL/PASS inspección Python local: exactamente9 rutas autorizadas cambiadas,
  índice sin cambios preparados, hashes CLI/tests iguales GREEN D, enlaces Markdown
  locales existentes, sin whitespace final. Lee estado/diff Git y no escribe.
  Inputs de revisión/dinámicos vigentes; no se repiten tests por cambios editoriales.
- REAL/PASS `git diff --no-ext-diff --check` y
  `git diff --no-ext-diff --cached --check`, exit0. Inspección completa de diff
  rastreado y archivos nuevos (CLI, tests, automation y registro) por orquestador.
- Hash documental final automation.md tras las dos correcciones editoriales E12:
  `d701fa0469bb12e62bfd029109d1e97192d08f84d24d02de307d7386a0106287`.
  Las otras7 huellas finales son exactamente las E11/E08; no se modificaron
  pruebas, producción CLI ni contratos técnicos después de las revisiones.
- Se resuelve la fila E13 pendiente de la matriz anterior con REAL/ESTÁTICA PASS.
  Todos los criterios técnicos aprobados satisfechos en su alcance y límites;
  cero bloqueadores abiertos, G0–G5 satisfechos. G6 permanece PENDIENTE/NO EJECUTADO,
  requiere aprobación explícita PO según su instrucción de detenerse aquí.
- Estado final: HEAD `5b2a539150eb0c56f6424d145d476fc88cf09ac6`, rama
  `chore/gymtracker-workflow-v1-1`; cinco archivos rastreados modificados y cuatro
  archivos nuevos (automation, CLI, tests y este registro). Ninguna ruta preparada,
  ningún cambio ajeno ni evidencia histórica alterados. Sin commit/push/merge/
  despliegue en GymTracker. Sin iniciar otra tarea.
- Este anexo solo actualiza evidencia; no es entrada congelada de los controles.
  No se registra hash del propio registro que se invalidaría al añadirlo.
- Próxima acción permitida: informar al PO y esperar decisión de G6. Una aprobación
  de G6 no autorizará implícitamente operaciones Git ni otra tarea.

### E14 — 2026-12-11T04:34:51Z / aprobación G6 y autorización independiente de commit

- Fuente: nueva petición explícita del PO en esta sesión: «Apruebo el cierre
  técnico G6 de WORKFLOW-V1-1 conforme a E13». G6 APROBADO en el alcance técnico
  de E13; permanecen todas las limitaciones, procedencias y resultados anteriores.
  La decisión humana no convierte revisión estática en ejecución ni amplía criterios.
- Autorización independiente: un único commit local con mensaje exacto
  `feat(workflow): add deterministic verification tools`, condicionado a controles
  satisfactorios. Baseline `5b2a539150eb0c56f6424d145d476fc88cf09ac6`, rama
  `chore/gymtracker-workflow-v1-1`. Sin push, merge, despliegue ni otra tarea.
- REAL/PASS preflight de cierre: baseline/HEAD/rama exactos, índice inicialmente
  vacío y exactamente las nueve rutas autorizadas. Las ocho huellas finales
  coinciden con E08/E11/E13, incluida automation.md final d701fa04…0106287.
  No se edita ninguno de esos ocho archivos. Front matter válido: nombre esperado,
  description y metadata.version 1.1; enlaces Markdown y whitespace comprobados.
- REAL/ESTÁTICA: diff rastreado completo y contenido de archivos nuevos revisados;
  se conserva evidencia dinámica vigente 21/21 PASS y ambos dictámenes independientes.
  No se repiten pruebas/build/Chromium ni se instancian agentes adicionales.
  Skill aplicada por /root: gymtracker-tdd-workflow; sin ECC adicional.
- Hooks comprobados: sin core.hooksPath configurado; directorio .git/hooks real,
  14 muestras .sample y ningún hook activo. Sin core.fsmonitor ni commit.gpgsign
  configurados y sin atributos filter/working-tree-encoding asignados a las rutas.
  No se habilitan/deshabilitan hooks ni se modifica configuración.
- E01–E13 quedan intactos como prefijo de 22476 bytes, SHA-256 previo al anexo
  `6c3003e7b8c0f262e44324fb91563d7e97ea49fa5c6f135c5664b84d787bb1d0`.
  Este hash se capturó ahora para comprobar preservación del registro al anexar;
  no reconstruye una huella histórica ni sustituye manifiestos del RED.
- Próxima acción autorizada: git add con las nueve rutas explícitas, comprobar
  `git diff --cached --check`, inventario exacto y bytes del índice frente al árbol;
  detenerse ante discrepancias. Solo tras PASS crear el único commit autorizado.
  Esos controles del índice y nuevo HEAD se informarán al PO con estadísticas y
  estado final; este anexo registra autorización, no anticipa éxito del commit.
