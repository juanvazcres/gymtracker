# Plantilla de evidencias v1.1

Ubicación propuesta: `docs/engineering-evidence/<GT-ID>/<run-id>/evidence.md`, relativa a la raíz. Usa ID del backlog y run-id técnico sin datos personales, por ejemplo `20261210-01`; valida que no contengan separadores ni recorridos `..`. Autoriza la ruta concreta antes de crearla. No generes registros al instalar, descubrir o validar estáticamente la skill.

El orquestador es el único escritor. Persiste entrada/decisión antes de cada transición, también al bloquear o reabrir. Conserva la secuencia: añade eventos/correcciones enlazados en vez de sustituir resultados pasados. Persistir no implica commit ni permiso para versionar.

Para mantenimiento sin GT usa solo el identificador/ruta autorizados expresamente.
Los registros históricos conservan formato y bytes; no migres sus evidencias.
Nunca sustituyas un manifiesto original perdido por una captura actual: registra
el hueco, gate bloqueado y fuente necesaria.

## Procedencia y estado

| Procedencia | Qué acredita |
| --- | --- |
| REAL | Herramienta ejecutada en esta tarea, con ejecutor, invocación y salida verificable; puede ser de un subagente real con referencia nativa verificable |
| APORTADA | Resultado anterior o informe recibido sin ejecución verificable actual; autor, fecha, fuente, aceptación y contraste identificados; no se renombra REAL por aceptarlo |
| ESTÁTICA | Inspección de archivos, contratos, diff o artefactos con rutas/líneas/huellas y límites; no acredita comportamiento dinámico |
| PENDIENTE | Evidencia insuficiente; dato/control faltante y siguiente paso permitido identificados; no equivale a éxito |

Separa procedencia de resultado: PASS / FAIL / NO EJECUTADO / NO APLICA. «PO acepta» es una decisión con alcance, no ejecución. Un fallo de setup es REAL/FAIL, pero no RED válido. Una revisión sin hallazgos no significa tests PASS.

## Contenido por ejecución

```markdown
# Evidence — task ID / run ID

## Contract
- Objective, GT ID, AUD/RF/RNF/HU/AC sources; absent links explicit.
- Branch, approved baseline, initial HEAD and tree/index/untracked status.
- Approved plan/criteria, exclusions, writable paths, authorization source.
- Permitted commands/effects/resources; target acceptance if applicable.
- Participants, actual native IDs, exclusive file/resource ownership.
- Agreed iteration budget, counting rule, attempts used/remaining.
- Phase/gate, blockers and documentation/closure permissions.
- Plan authorization versus technical phase readiness (separate decisions).

## Input manifests
| Snapshot / purpose | Path | SHA-256 | Baseline or origin |
| --- | --- | --- | --- |

Include production and control inputs: tests, fixtures/helpers/setup,
runner/config/scripts/lockfile, new untracked files and complete relevant
test-suite file list. Record environment/tool versions separately.

## Events (append before each transition)
### Event ID / timestamp / cycle / executor
- Phase/transition; native task ID where applicable.
- Criterion/guarantee and related evidence/handoff IDs.
- Provenance: REAL / APORTADA / ESTÁTICA / PENDIENTE; source/date.
- Input snapshot, environment/versions, isolation and output ownership.
- Exact command/cwd, or inspected file:line scope.
- Expected/observed, exit status or not applicable, causal excerpt.
- Result: PASS / FAIL / NO EJECUTADO / NO APLICA; RED validity.
- Artifacts/source location and permanence; limits/missing data.
- Gate: satisfied / blocked / not applicable with reason.
- Decision, authorization reference, blockers and next permitted action.
- Resource identity/owner/state and reconciliation if resumed.

## Test integrity per cycle
| Path | SHA-256 at RED, before GREEN | After GREEN | Refactor/final | Comparison |
| --- | --- | --- | --- | --- |

Record added/removed paths; link pre-GREEN manifest to its earlier event.
Never reconstruct a missing historical hash from today's file.

## Handoffs and findings
- Completed handoff, ownership release/acceptance, actual agent response.
- Finding ID, severity, file:line, trigger/outcome, snapshot and owner.
- Resolution, new RED/GREEN if needed, attempts consumed, review status.

## Final acceptance
| Criterion | Test/inspection | Evidence ID/provenance | Final input match | Status/gap |
| --- | --- | --- | --- | --- |

- Final HEAD/branch, staged/unstaged/untracked paths, complete diff review.
- Reused controls/reviews and valid inputs; invalidated controls rerun.
- Required unresolved evidence versus explicitly deferred gaps.
- Updated docs, residual risks, skills and agents actually used.
- Technical verdict, approvals still required, next permitted action.
```

Conserva salidas causales breves y metadatos suficientes para contrastar resultados. Excluye entrenamientos, credenciales, variables de entorno completas, bases, perfiles del navegador y logs extensos. Los temporales son auxiliares: `/tmp` puede desaparecer y no sustituye el resumen persistente ni una huella anterior requerida. Si faltan, marca el hueco y bloquea el gate pertinente.

## Capturas y controles v1.1

Persiste JSON original de manifest con propósito, evento y fecha antes de GREEN;
registra luego compare/scope y límites de automation.md. La CLI no escribe estos
datos. Si el inventario incluye información sensible, detén su persistencia y
resuelve el alcance antes de capturarlo.

Por control conserva descriptor C de automation.md, salida causal, entorno,
versiones, permisos y dependencias externas pertinentes. El comando es descriptivo,
nunca ejecutable por control. `inputMatch:true` no convierte un control fallido
en PASS. Los JSON pueden incluirse como bloques en este registro autorizado sin
crear rutas adicionales. El registro evolutivo no puede ser su propia entrada
congelada: declara la exclusión por propósito y revisa su delta aparte. Si un
snapshot completo lo incluye, añadir eventos invalida igualdad y debe reconocerse;
nunca elimines entradas para aparentar vigencia.

Al reanudar registra evento original, huellas recuperadas, diferencias, identidad,
estado y propietario real de recursos, liberación/aceptación de rutas, controles
reutilizados/invalidados y presupuesto acumulado. PID/puerto sin inicio o token
verificable no acredita identidad. No hay terminación automática.
