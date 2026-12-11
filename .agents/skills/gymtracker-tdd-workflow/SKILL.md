---
name: gymtracker-tdd-workflow
description: Coordina incrementos de ingeniería de GymTracker con trazabilidad, TDD, delegación nativa selectiva y evidencias persistentes. Úsala para correcciones, funcionalidades o refactors con gates; no para consultas simples ni como autorización de ejecución.
metadata:
  version: "1.1"
---

# GymTracker TDD Workflow v1.1

## Política y fuentes

Lee [AGENTS.md](../../../AGENTS.md) de la raíz y cualquier instrucción aplicable al alcance. Su política es obligatoria durante todo el ciclo y para cada participante. Esta skill no concede permisos. Conserva las autorizaciones y restricciones de la sesión; aprobar documentación o disponer de herramientas no autoriza implementación, delegación ni ejecución.

Resuelve la tarea contra [ENGINEERING_BACKLOG.md](../../../docs/ENGINEERING_BACKLOG.md), [TECHNICAL_AUDIT.md](../../../docs/TECHNICAL_AUDIT.md), [REQUIREMENTS.md](../../../docs/REQUIREMENTS.md) y [BUSINESS_RULES.md](../../../docs/BUSINESS_RULES.md). Consulta [BACKLOG.md](../../../docs/BACKLOG.md) para HU/AC y [ROADMAP.md](../../../docs/ROADMAP.md) / [PRODUCT_VISION.md](../../../docs/PRODUCT_VISION.md) para decisiones de producto. Conserva IDs y distingue borradores, decisiones DP aprobadas y preguntas P abiertas. No inventes relaciones ni estados.

Los resultados fechados GT-ENG-02, GT-ENG-03 y GT-FIX-01 son antecedentes del proceso, no permisos actuales. Contrasta pendientes históricos de auditoría/estrategia con cierres posteriores, sin declarar completos criterios más amplios que lo probado.

## Preparación

1. Registra objetivo, ID GT existente o propuesta pendiente de aceptación (o identificador de mantenimiento autorizado sin relación GT inventada), baseline/HEAD, rama, estado del índice y archivos sin seguimiento. Conserva cambios ajenos; detén el trabajo afectado ante diferencias inesperadas.
2. Inspecciona contratos, dependencias y [TESTING_STRATEGY.md](../../../docs/TESTING_STRATEGY.md). Selecciona controles existentes por riesgo y revisa sus efectos antes de ejecutarlos. La ausencia de infraestructura es un bloqueo, nunca RED.
3. Presenta plan incremental, exclusiones, criterios observables, riesgos de datos/offline, propietarios por ruta, comandos y permisos. Incluye ruta de evidencias y presupuesto acordado si habrá reintentos. Obtén aprobación antes de implementar, salvo que la autorización vigente ya cubra concretamente esas fases y rutas.
4. Lee [quality-gates.md](references/quality-gates.md) antes de decidir transiciones. Usa [evidence-template.md](references/evidence-template.md) para persistir evidencia antes de cada transición y [handoff-template.md](references/handoff-template.md) al delegar o transferir propiedad. La [guía del proyecto](../../../docs/AGENT_WORKFLOW.md) explica antecedentes y límites.

Propón `docs/engineering-evidence/<GT-ID>/<run-id>/evidence.md` para futuras ejecuciones. Incluye la ruta exacta en el alcance autorizado antes de crearla; no generes registros al descubrir esta skill. El orquestador es su único escritor. Excluye datos personales, credenciales, volcados de almacenamiento y logs completos innecesarios.

Para mantenimiento sin GT, usa solo el identificador/ruta aceptados por el PO.
No reescribas ejecuciones históricas para adecuarlas a v1.1. Carga referencias por
decisión: gates al transicionar, plantilla al registrar, handoff al transferir y
[automation.md](references/automation.md) al usar la CLI o reanudar. No copies
fuentes ya identificadas por ruta, snapshot y evento. Plan aprobado no acredita
infraestructura, RED, propietario libre ni disponibilidad técnica de otra fase.

## CLI de lectura y reanudación

Una sola [CLI](scripts/workflow-tools.mjs), sin dependencias nuevas, admite
`manifest`, `compare`, `scope` y `control` con JSON por stdin/stdout. Lee el
[contrato](references/automation.md) antes de invocarla. Requiere autorización de
lectura/ejecución; nunca ejecuta el descriptor de un control ni decide gates.

`manifest` captura HEAD, índice y no rastreados no ignorados, bytes y ejecutabilidad.
`compare` contrasta inventarios/huellas; `scope` comprueba rutas exactas aprobadas
contra dos snapshots y preserva diferencias ajenas iniciales; `control` valida
estructura/estado y compara entradas. Código 0 solo acredita su comprobación
estructural; no veracidad, suficiencia semántica, seguridad absoluta ni aprobación.
Identifica aparte inputs ignorados necesarios: este inventario no acredita
dependencias externas ni entorno.

Al reanudar, recupera manifiestos originales y eventos; contrasta autorizaciones,
HEAD/rama/alcance y captura actual con escritores detenidos. Concilia agentes y
recursos por identidad/dueño real antes de reasignar. Registra PID e inicio/token,
perfil/ruta/origen/puerto según recurso; un identificador aislado no prueba
propiedad. La CLI no consulta ni termina procesos. Si faltan huellas históricas,
bloquea el gate afectado; no las reconstruyas con bytes actuales. Preserva intentos
usados, procedencia y bloqueadores al transferir o reanudar.

## Participantes y delegación real

Selecciona solo los roles necesarios entre los seis perfiles de [.codex/agents/](../../../.codex/agents/):

| Perfil | Cuándo y responsabilidad |
| --- | --- |
| `gymtracker_planner` | Ambigüedad técnica, dependencias o varios incrementos: propone plan en conversación; solo lectura |
| `gymtracker_tdd_guide` | Caracterización y RED: escribe solo pruebas, fixtures/helpers asignados; ejecuta controles autorizados |
| `gymtracker_developer` | GREEN/refactor aprobado: escribe solo producción asignada; nunca cambia pruebas |
| `gymtracker_code_reviewer` | Revisión estática independiente del diff y contratos según riesgo |
| `gymtracker_architect` | Revisión estática de persistencia, identidad, offline o límites arquitectónicos afectados |
| `gymtracker_security_reviewer` | Revisión estática de límites de confianza, datos sensibles, entradas externas o recuperación afectados |

Lee el TOML seleccionado antes del despacho y respeta sus restricciones. Los tres revisores no escriben informes en disco ni ejecutan pruebas/builds/scanners; el orquestador registra sus respuestas. Ninguno de estos perfiles delega a su vez.

Comprueba que la herramienta nativa de subagentes expone el perfil exacto y que la delegación está autorizada. Instáncialo mediante esa herramienta y registra ID real, perfil, alcance, estado y entrega. Leer un TOML o adoptar su perspectiva no crea una instancia independiente. No simules agentes mediante secciones de una respuesta, shells o tareas CLI paralelas. Si falta capacidad/autorización, informa y detén la delegación requerida; una ejecución individual aprobada se identifica como tal y no satisface una revisión independiente exigida.

Asigna un único escritor por archivo y recurso mutable, incluido el registro. Informa a cada escritor de que comparte el repositorio y debe conservar cambios ajenos. Serializa pruebas → producción y cambios sobre recursos compartidos. Solo paraleliza tareas independientes con rutas/recursos disjuntos; revisores de solo lectura pueden revisar simultáneamente un snapshot estable sin escritores. El orquestador integra y decide gates; un veredicto no autoriza cierre ni operaciones Git.

Consulta skills ECC instaladas solo si mejoran la tarea: `change-impact` / `intent-driven-development` para plan; `tdd-workflow` / `react-testing` para pruebas; `react-patterns` / `typescript-patterns` / `error-handling` para desarrollo; `security-review` / `architecture-decision-records` según revisión; `verification-loop` para verificación final. Resuelve rutas desde el catálogo local; si falta, usa solo configuración/registro de la instalación activa y su subárbol ECC, sin elegir automáticamente la caché más reciente. Lee cada SKILL.md aplicada e informa ausencias sin descargar sustitutos. Adapta instrucciones a AGENTS.md y al alcance: sin commits por fase, hooks, cobertura arbitraria, herramientas nuevas ni comandos automáticos.

## Ciclo autorizado

1. **Caracterización cuando proceda:** conserva garantías actuales antes de refactors significativos o cambios de riesgo sin protección suficiente. Puede pasar desde el inicio. Identifica defectos conocidos sin convertirlos en contrato deseado. Documentación, infraestructura o refactor sin cambio funcional pueden justificar RED no aplicable en el plan; una corrección o funcionalidad nueva nunca lo omite.
2. **RED:** el responsable TDD reproduce el comportamiento aprobado sin cambios productivos. Exige fallo atribuible según G2. Persiste baseline, comando, caso, esperado/observado, salida causal y código. Congela el manifiesto SHA-256 de pruebas, fixtures/helpers y setup antes de entregar a GREEN. No pases a producción con RED ausente o no verificable.
3. **GREEN:** entrega pruebas congeladas al Developer con G2 satisfecho. Implementa el mínimo aprobado y repite el objetivo RED y regresiones acordadas. Contrasta rutas/huellas antes y después de GREEN. El Developer no modifica, debilita ni omite pruebas. Una discrepancia bloquea el gate; no regeneres huellas anteriores.
4. **REFACTOR opcional:** justifica beneficio y confirma alcance/propiedad después de GREEN; omítelo con motivo si no aporta valor. Conserva pruebas congeladas y repite controles afectados. No amplíes contratos ni arquitectura implícitamente.
5. **Revisión:** aplica independencia según riesgo sobre archivos/huellas concretos. Un hallazgo bloqueante abre el Feedback Loop de la referencia; GREEN previo no lo neutraliza. Reutiliza revisiones solo si entradas y supuestos siguen vigentes.
6. **Verification Loop y cierre:** verifica el contenido final, incluidos nuevos archivos y documentación. Vincula controles/revisiones a manifiestos de entradas, entorno y alcance; invalida solo lo afectado por cambios posteriores. Completa matriz de criterios, brechas y evidencias. Actualiza documentación autorizada y solicita únicamente las aprobaciones finales que falten.

## Autonomía y detención

Avanza entre fases ya autorizadas sin pedir aprobaciones repetidas si el gate está satisfecho y registrado. Detén la transición ante RED inválido/ausente para una corrección, alcance inesperado, bloqueadores abiertos, decisiones de negocio, evidencias faltantes, permisos insuficientes o presupuesto acordado agotado. Diagnostica dentro de los permisos vigentes y devuelve una decisión concreta cuando haga falta; el silencio no autoriza continuar.

Dependencias, solicitudes externas, migraciones o ampliación de permisos requieren autorización específica. Mantén la puerta AC-022 de las fuentes antes de afectar esquemas existentes. Esta skill nunca autoriza por sí misma commits, push, merge, publicación, despliegues, hooks u operaciones destructivas. El cierre técnico no ejecuta esas acciones ni inicia otra tarea.
