# Workflow de ingeniería multiagente de GymTracker

Versión 1.1. Baseline original de diseño v1: `a286cc82b01c3683cf6040eb50016c1e0e4a9e14`; baseline del incremento v1.1: `5b2a539150eb0c56f6424d145d476fc88cf09ac6`. Esta guía describe la skill [gymtracker-tdd-workflow](../.agents/skills/gymtracker-tdd-workflow/SKILL.md). [AGENTS.md](../AGENTS.md) sigue siendo la política obligatoria y [TESTING_STRATEGY.md](TESTING_STRATEGY.md) mantiene herramientas, aislamiento y límites de pruebas.

## Incremento v1.1

Se conserva G0–G6 y las aprobaciones humanas. La aprobación de un plan determina
qué puede hacerse; la disponibilidad técnica de la fase requiere comprobar RED,
evidencias originales, infraestructura, propiedad exclusiva y recursos. Se
registran ambas decisiones por separado antes de continuar fases autorizadas.

La [automatización local](../.agents/skills/gymtracker-tdd-workflow/references/automation.md)
define una única CLI Node.js de lectura, sin dependencias nuevas, con entrada y
salida JSON. `manifest` inventaría HEAD/índice/no rastreados no ignorados y huellas;
`compare` detecta contenido, altas/bajas y cambios preparados; `scope` contrasta
rutas exactas aprobadas sin restaurar cambios ajenos; `control` valida registros
y compara entradas, sin ejecutar el comando que describen. No hay shell, diff
externo, actualizaciones del índice ni terminación de procesos desde la CLI.

La CLI comprueba estructura e igualdad; no certifica veracidad, suficiencia
semántica, seguridad absoluta ni aprobación de gates. Un control fallido puede
tener estructura válida, y procedencia APORTADA conserva su condición aunque sus
entradas coincidan. Inputs ignorados/externos y entorno se contrastan aparte.
Su captura requiere escritores detenidos y no promete atomicidad frente a un
adversario concurrente. No genera evidencias al descubrir la skill.

Para reanudar: recuperar contrato/autorización y eventos/manifiestos originales;
contrastar baseline/rama/alcance; identificar agentes/recursos por dueño e identidad
verificable; comparar entradas; conciliar propiedad y controles vigentes/invalidados;
persistir decisión, presupuesto y próxima fase. Un PID/puerto aislado no demuestra
identidad. No reconstruir huellas perdidas ni reescribir historia: bloquear la
fase que las requiere. El protocolo completo está en automation.md.

Los [handoffs compactos](../.agents/skills/gymtracker-tdd-workflow/references/handoff-template.md)
usan IDs/rutas/huellas de eventos para evitar copias, conservando contratos,
propiedad, RED, controles, permisos, recursos y condiciones de parada. Se mantiene
la plantilla ampliada para casos complejos. Cargar referencias al necesitarlas
reduce repetición; no se afirma ahorro medido de tokens ni rendimiento.

Ejecución actual: [WORKFLOW-V1-1 / 20261210-01](engineering-evidence/WORKFLOW-V1-1/20261210-01/evidence.md),
identificador autorizado de mantenimiento, sin vínculo GT inventado. Pruebas de la
CLI con node:test y repositorios temporales sintéticos; no amplían la verificación
funcional de GymTracker ni sus garantías de datos/offline. La evidencia y cierre
históricos de v1 siguientes conservan su procedencia y alcance originales.

## Arquitectura y responsabilidades

El orquestador interpreta la petición, conserva autorizaciones, selecciona especialistas, asigna propiedad, registra evidencias y decide transiciones. La skill aporta el procedimiento reutilizable; los perfiles de [.codex/agents/](../.codex/agents/) delimitan responsabilidades; las skills ECC aportan técnicas puntuales. Ninguna capa sustituye los permisos efectivos del entorno.

| Perfil existente | Entrega y límites | Selección |
| --- | --- | --- |
| [gymtracker_planner](../.codex/agents/gymtracker_planner.toml) | Plan/trazabilidad en conversación; solo lectura, sin ejecutar controles | Dependencias, incertidumbre o varios incrementos |
| [gymtracker_tdd_guide](../.codex/agents/gymtracker_tdd_guide.toml) | Caracterización, pruebas y RED; solo rutas de pruebas asignadas y ejecución autorizada | Comportamiento funcional o protección previa necesaria |
| [gymtracker_developer](../.codex/agents/gymtracker_developer.toml) | Producción mínima, GREEN y refactor aprobado; no edita pruebas | Implementación productiva autorizada |
| [gymtracker_code_reviewer](../.codex/agents/gymtracker_code_reviewer.toml) | Revisión estática del diff y contratos; sin escrituras ni ejecución | Corrección compleja, persistencia o integridad |
| [gymtracker_architect](../.codex/agents/gymtracker_architect.toml) | Revisión estática de datos, identidad, offline y evolución | Responsabilidades, contratos o almacenamiento afectados |
| [gymtracker_security_reviewer](../.codex/agents/gymtracker_security_reviewer.toml) | Revisión estática de activos y límites de confianza | Importación, privacidad, acceso o recuperación afectados |

No todos los incrementos requieren seis agentes. El orquestador puede planificar una tarea pequeña y revisar documentación de bajo riesgo. Cuando un gate exige independencia, otra perspectiva del propio orquestador no la satisface.

Instanciar significa usar la herramienta nativa con el perfil registrado, recibir un ID real y recoger su entrega/estado. Leer el TOML o aplicar un perfil en la conversación principal se declara como tal. No se simulan instancias. Comprueba disponibilidad y autorización en cada sesión; los perfiles no garantizan registro nativo en otra instalación. Los seis perfiles existentes no delegan a otros agentes.

## Evidencia del primer ciclo

Fuente persistente: secciones fechadas «Resultado de GT-ENG-02», «Resultado de GT-ENG-03» y «Resultado de GT-FIX-01» de [ENGINEERING_BACKLOG.md](ENGINEERING_BACKLOG.md). Son antecedentes consultados estáticamente al crear v1; no se repitieron sus ejecuciones.

| Trabajo | Hecho registrado y lección reutilizada |
| --- | --- |
| GT-ENG-02 | Harness aislado y dos smoke tests; revisiones previas aceptadas y ajuste puntual del TDD Guide. Separar aprobación de infraestructura/dependencias de pruebas funcionales; inspeccionar expectativas independientes y no confundir simulación con navegador |
| GT-ENG-03 | Subagente nativo `gymtracker_tdd_guide`, `/root/characterization_tests`; siete caracterizaciones y dos smoke tests PASS. No necesitó RED inventado; guardar intacto no demostraba asociación visual correcta |
| GT-FIX-01 | RED 6 FAIL/9 PASS → GREEN 15 PASS; hallazgo de duplicados → segundo RED 2 FAIL/20 PASS → GREEN 22 PASS. El hallazgo reabrió el ciclo y el cierre exigió recuperar/contrastar huellas anteriores, conservando controles vigentes |

GT-FIX-01 distingue RED/GREEN y revisión aportados y aceptados por el PO de controles finales realmente ejecutados en el cierre. v1 conserva esa separación y añade registro por transición para reducir dependencia de conversaciones y temporales. No afirma que ese registro nuevo existiera en el primer ciclo ni inventa IDs de agentes no documentados.

La [auditoría](TECHNICAL_AUDIT.md) es evidencia estática histórica. Sus hallazgos y los pendientes de la estrategia se contrastan con cierres posteriores del backlog. [REQUIREMENTS.md](REQUIREMENTS.md) y [BUSINESS_RULES.md](BUSINESS_RULES.md) distinguen borradores y decisiones aprobadas; la skill no resuelve P-001 a P-012.

## Flujo y quality gates

1. Resolver petición/ID GT y contrastar AUD/RF/RNF/HU/AC, baseline, rama y cambios existentes. Las relaciones ausentes se informan, no se inventan (G0).
2. Inspeccionar contratos/infraestructura; presentar criterios, exclusiones, riesgos, archivos/propietarios, permisos y controles. Confirmar aprobación vigente antes de implementar (G1).
3. Caracterizar ante riesgo sin protección o refactor significativo. Para corrección/funcionalidad, escribir primero el reproducer y demostrar RED atribuible; congelar pruebas y persistir evidencia (G2).
4. Transferir el handoff a producción, implementar el mínimo y demostrar GREEN con las mismas pruebas y regresiones acordadas; comparar huellas/rutas (G3).
5. Refactor opcional justificado y verificación afectada. Revisión independiente según riesgo sobre snapshot estable (G4).
6. Resolver bloqueadores mediante Feedback Loop: un defecto exige nuevo RED sobre GREEN anterior antes de cambiar producción; evidencia faltante exige recuperar/contrastar o verificar dentro de permisos. Registrar intentos y respetar presupuesto.
7. Verification Loop del contenido final, documentación autorizada, diff y matriz criterio/evidencia. Reportar brechas y Git; cerrar solo con gates/aprobaciones satisfechos (G5/G6).

Las condiciones precisas están en [quality-gates.md](../.agents/skills/gymtracker-tdd-workflow/references/quality-gates.md). Cada transición exige registro previo. Una corrección sin RED verificable se detiene; setup fallido no sirve. Documentación, infraestructura o refactor sin cambio funcional pueden justificar RED no aplicable en el plan. Caracterización PASS no sustituye el reproducer de un defecto.

Verification Loop selecciona controles por contenido/riesgo. Consulta scripts y límites en la estrategia; no instales lint/cobertura/E2E ni ejecutes build por rutina. Un control obligatorio pendiente bloquea el cierre; una verificación fuera del criterio aprobado se declara limitada/diferida. Distingue aceptación local de aceptación en navegador o destino.

## Handoff y propiedad

Usa [handoff-template.md](../.agents/skills/gymtracker-tdd-workflow/references/handoff-template.md) por delegación/transferencia. Incluye objetivo, perfil/ID real, baseline/snapshot, autorización, rutas exactas, contratos, criterios, comandos/efectos, aislamiento, evidencia, presupuesto y parada. El agente responde en conversación; el orquestador registra.

Un archivo o recurso mutable tiene un único escritor. El TDD Guide entrega pruebas congeladas; el Developer escribe producción y devuelve necesidades ajenas a su propiedad. El orquestador escribe documentación/evidencias autorizadas. Termina la propiedad anterior antes de reasignar; todos conservan cambios ajenos.

El paralelismo requiere entradas, rutas y recursos independientes. Dos tareas con archivos distintos pueden competir por una base, perfil o servidor; en ese caso se serializan. Revisores pueden trabajar en paralelo sobre el mismo snapshot de solo lectura con escritores detenidos. No se integra una entrega sin revisión y gate del orquestador.

## Gestión de evidencias

Ruta propuesta: `docs/engineering-evidence/<GT-ID>/<run-id>/evidence.md`. Se crea solo para tareas futuras con la ruta exacta autorizada; v1 no crea registros de ejecución. La [plantilla de evidencias](../.agents/skills/gymtracker-tdd-workflow/references/evidence-template.md) define contrato, eventos, manifiestos, handoffs, hallazgos y aceptación.

Cada evento distingue REAL, APORTADA, ESTÁTICA y PENDIENTE, además del resultado. Enlaza comando/inspección, ejecutor, fecha, baseline, entradas SHA-256, entorno, esperado/observado, código y salida causal breve. Evidencia aportada conserva autor/fuente y no se convierte en ejecución actual. Aceptación humana y suficiencia técnica se registran por separado.

Las huellas de pruebas, fixtures/helpers/setup se guardan al aceptar RED antes de GREEN y se contrastan tras GREEN, refactor y cierre, incluidas altas/bajas de rutas. Las entradas de controles incluyen código, configuración y dependencias pertinentes. Un cambio posterior invalida solo controles/revisiones dependientes; no reconstruyas una huella histórica ausente con contenido actual.

El resumen persistente permite reanudar. `/tmp` puede alojar auxiliares autorizados sin garantía de conservación. No guardes datos personales, secretos, perfiles, bases o logs completos innecesarios. Persistir no autoriza commit; revisa también el registro antes de versionarlo.

## Autonomía y aprobaciones

Una aprobación puede abarcar varias fases concretas. Superado/registrado cada gate, el orquestador continúa entre ellas sin pedir la misma aprobación. Plan, rutas, comandos y restricciones delimitan autonomía.

Se detiene ante alcance inesperado, RED inválido para corrección, bloqueadores, decisiones de negocio, evidencia requerida ausente, permisos insuficientes o presupuesto agotado. Devuelve diagnóstico y propuesta concreta. No hay reintentos ilimitados; sin presupuesto acordado no se inician loops automáticos.

Dependencias, red, migración o permisos nuevos exigen autorización específica, con AC-022 antes de afectar esquemas existentes según las fuentes. La skill no autoriza commits, push, merge, despliegues, hooks ni operaciones destructivas. Cada operación conserva la puerta de AGENTS.md; aprobar cierre técnico no la ejecuta implícitamente.

## Consumo eficiente de tokens

Carga referencias al llegar a sus decisiones: gates para transiciones, handoff para delegación, plantilla para registro. Lee documentos/contratos relevantes; evita copiar el repositorio o los seis perfiles a cada participante. Respeta las lecturas obligatorias de cada perfil.

Entrega solo problema, contratos, rutas, snapshot y evidencias necesarios. Pide hallazgos concretos y resúmenes causales; conserva detalle una vez mediante IDs del registro. No delegues por cuota ni dupliques auditorías enteras por un delta pequeño. Reutiliza controles vigentes comprobando entradas; el ahorro se subordina a evidencia suficiente.

Selecciona skills ECC desde el catálogo local y léelas antes de aplicarlas; informa ausencias sin descargar herramientas. Sus ejemplos de commits, hooks, cobertura mínima o infraestructura no amplían permisos ni reemplazan la estrategia.

## Ejemplos de invocación

Invocaciones futuras, sin iniciar tareas ni conceder permisos actuales:

```text
Usa $gymtracker-tdd-workflow para preparar el plan de la corrección GT indicada
en el backlog. Solo inspección local; presenta criterios, participantes,
archivos, ruta de evidencias y controles. Espera aprobación para implementar.
```

```text
Usa $gymtracker-tdd-workflow para continuar el incremento cuyo plan ya aprobé.
Contrasta contrato y evidencias persistidas. Avanza entre fases autorizadas
solo si sus gates se cumplen; informa diferencias y bloqueadores.
```

```text
Revisa el cierre con $gymtracker-tdd-workflow usando únicamente inspección
estática y evidencias aportadas. No ejecutes controles ni instancies agentes.
Si falta evidencia requerida, devuelve el gate bloqueado y el dato necesario;
no declares terminado el incremento.
```

## Compatibilidad y límites de v1

La instalación consultada en la validación inicial es `codex-cli 0.174.0`. La inspección estática del binario instalado encontró `.agents/skills` junto a referencias al descubrimiento de skills del repositorio. Se conserva `.agents/skills/gymtracker-tdd-workflow/` sin configuración adicional ni alternativa global. El smoke test posterior reportó descubrimiento nativo y carga explícita satisfactorios; su aceptación y sus límites se registran abajo.

`skill-creator` local guio formato y referencias. Los archivos se redactaron directamente porque el inicializador genera también `agents/openai.yaml`, fuera de las cinco rutas autorizadas. Ese metadato es opcional; no se establece invocación exclusiva y se conserva la selección automática predeterminada. Descubribilidad no autoriza ejecutar acciones.

Se consultaron `ecc:tdd-workflow` y `ecc:verification-loop` para adaptar gates, sin ejecutar sus workflows en esta creación. Se inspeccionaron los seis perfiles sin instanciar subagentes. Sus restricciones de comportamiento no crean sandbox independiente.

Validación estática inicial de v1: estructura/front matter, referencias, perfiles, restricciones, diff y recorrido estático de tres escenarios: corrección con RED/GREEN; hallazgo bloqueante tras GREEN; cierre con evidencia insuficiente. Ese recorrido es distinto de los cinco escenarios simulados del smoke test posterior. Ninguno demuestra comportamiento futuro del modelo, rendimiento o ahorro medido de tokens. No revalida las 22 pruebas históricas ni amplía IndexedDB simulado a navegador/offline.

## Evidencia aceptada y cierre de v1

El 2026-12-10 el PO aceptó expresamente la validación estática y el smoke test reportado, y autorizó este cierre documental y un único commit local de las cinco rutas de v1. Fuente: petición de cierre de esta sesión, sobre la rama `chore/gymtracker-tdd-workflow` y el baseline `a286cc82b01c3683cf6040eb50016c1e0e4a9e14`.

| Evidencia | Procedencia y resultado | Alcance aceptado |
| --- | --- | --- |
| Validación estática reportada | APORTADA / PASS, aceptada por el PO | Estructura y restricciones de v1 |
| Smoke test: descubrimiento nativo | APORTADA / PASS, aceptada por el PO | Descubrimiento reportado en la sesión probada |
| Smoke test: carga explícita | APORTADA / PASS, aceptada por el PO | Carga explícita reportada de la skill |
| Smoke test: seis perfiles disponibles | APORTADA / PASS, aceptada por el PO | Disponibilidad reportada de los seis perfiles existentes |
| Smoke test: cinco escenarios simulados | APORTADA / PASS, aceptada por el PO | Cinco escenarios reportados como aprobados en simulación |

La fuente de este cierre aporta ese resumen y su aceptación, no las invocaciones, salidas completas, IDs de instancias, detalle de los cinco escenarios ni manifiestos históricos del smoke test. No se reconstruyen esos datos ni se presenta la evidencia aceptada como ejecución actual. La disponibilidad de perfiles no acredita su instanciación ni seis entregas independientes. La simulación no acredita un ciclo productivo real, persistencia en navegador, offline ni compatibilidad con otras instalaciones o sesiones.

En este cierre se inspeccionan estáticamente alcance, huellas, front matter, enlaces locales, hooks y diff completo. RED no aplica por ser un cierre documental sin cambio funcional. Por instrucción expresa del PO no se repite el smoke test, no se ejecutan pruebas productivas ni se instancian agentes. Se aplica la skill `gymtracker-tdd-workflow` en el orquestador; no se inicia otro incremento. No se realizan solicitudes externas, push, merge ni despliegues.

Las siguientes huellas SHA-256 se capturaron al iniciar este cierre para comprobar la conservación exacta de `SKILL.md` y sus tres referencias. Identifican los bytes actuales; no reconstruyen un manifiesto del smoke test anterior.

| Archivo bajo `.agents/skills/gymtracker-tdd-workflow/` | SHA-256 conservado |
| --- | --- |
| `SKILL.md` | `924bba29ad9875ba3a9e5b2eae579b6e7fde0d4406a0940f49b0b9ca9eb844e3` |
| `references/quality-gates.md` | `12d41d9b3bbb1a791a5f4b88f8ccac2cc2250166ceac21bfb9faa4fb378822af` |
| `references/handoff-template.md` | `056c0b8e7947a0bcbd97cc008493e230d7fe1cdf921c2121c07fdc090781f5c7` |
| `references/evidence-template.md` | `4d4733319f1437ca8aebaf186ae753abb6ff777e2ab801ce622db743f165ad5c` |
