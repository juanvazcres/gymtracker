# Plantilla de handoff v1.1

Completa campos pertinentes; una ausencia que impida el gate es bloqueante. El orquestador incorpora asignación/respuesta al [registro](evidence-template.md); los perfiles existentes entregan en conversación y no escriben ese archivo.

## Handoff compacto predeterminado

Referencia eventos/manifiestos originales en vez de copiar contratos y logs.
Compactar no elimina evidencia requerida. Antes del despacho lee el perfil real;
no repitas planificación aprobada mediante otro agente.

```text
Task/cycle; native profile + actual ID (pending until dispatch):
Objective/deliverable + observable acceptance:
Authorization event; approved phases; technically ready gate + evidence event:
Branch/HEAD/baseline; immutable input/test manifest IDs + hashes:
Exclusive writable paths/resources + owner (none for static review):
Prior owner released / new owner accepted; other participants/barrier:
Contracts/policy/profile paths + relevant RF/HU/AC or explicit absence:
Exact permitted controls/cwd/effects/isolation; sole evidence writer/path:
RED case/expected/observed/exit/source; frozen rerun + regressions:
Resources: kind/owner/locator/identity/state; reconciliation source if resumed:
Attempts used/remaining per blocker; missing evidence/stop/next permitted step:
Return: changed paths, input match, actual results or static findings + limits.
```

En reanudación, una huella requerida perdida bloquea la transferencia afectada.
No atribuyas procesos por PID/puerto solamente ni termines recursos desde la CLI.
No confundas aprobación del plan con gate disponible. Para casos complejos usa
el detalle ampliado siguiente, manteniendo IDs estables y fuentes originales.

## Detalle ampliado cuando haga falta

```text
Task / increment / cycle:
Parent orchestrator:
Native profile and actual task ID (pending until dispatch):
Objective and expected deliverable:
Branch / HEAD / approved baseline / input snapshot:
GT / AUD / RF / RNF / HU / AC links, source and approval status:
Applicable AGENTS.md and profile path:
Approved plan and authorization reference:

Exclusive writable files (exact paths; none for static reviewers):
Read dependencies and contracts:
Shared mutable resources and exclusive owner:
Other participants / independent parallel work / sequential barrier:
Transfer: former owner released writes; new owner accepts scope:
Permitted commands, working directory, effects and output paths:
Isolation: synthetic fixtures, database/profile/cache, no personal data:
Evidence exact path; sole writer is parent:

Acceptance criteria and guarantees to preserve:
Input evidence IDs and provenance:
Characterization results and known defects:
RED case / command / expected vs observed / exit / causal excerpt:
Production snapshot at RED:
Frozen test manifest (paths + SHA-256) and rerun target:
Authorized regression controls:
Review focus and risk, if reviewer:
Iteration budget, attempts used and stopping conditions:
Missing evidence / blockers / decisions required:

Return to parent:
- Actual changed files and snapshot; no reverted peer edits.
- Actual commands/results with evidence IDs, executor and limitations.
- Test manifest after GREEN and comparison to input, if applicable.
- Findings: file:line, trigger, outcome, impact, proposed verification.
- Acceptance, blockers, next permitted step and skills actually used.
```

Antes del despacho, indica: «Compartes el repositorio con otros participantes. Conserva sus cambios y detente ante propiedad superpuesta; no reviertas ediciones ajenas». Ningún agente amplía rutas ni autoriza integraciones; devuelve esas necesidades al orquestador.

La transferencia TDD → Developer congela escritura de pruebas y entrega RED/manifiesto antes de editar producción. Las revisiones leen un snapshot estable; suspende escritores hasta recibirlas. Para cambiar pruebas, termina la propiedad previa y asigna el nuevo ciclo; nunca dos escritores sobre el mismo archivo.
