---
name: engineering-tdd-workflow
description: "Coordina incrementos de ingeniería con contexto del proyecto, G0–G6, TDD, delegación proporcional y evidencias. Usar para cambios, correcciones o refactors con gates; no para consultas simples ni como permiso de ejecución."
metadata:
  version: "1.1"
  kit-version: "0.1.0"
---

# Engineering TDD Workflow — adaptador Codex

Este adaptador integra el procedimiento v1.1 con Codex; los contratos generales
están en el core autocontenido. Leer las políticas aplicables del consumidor,
su `AGENTS.md` y `project-context.toml`, o la ubicación de contexto explícitamente
indicada por ese proyecto. Son entradas del consumidor, no archivos proporcionados
por esta skill. Obtener allí stack, arquitectura, convenciones, documentación,
requisitos, reglas de negocio, comandos, restricciones, criterios, identificadores,
idiomas y lugares de evidencia. No imponer fuentes, tecnologías o dominio.

Esta skill no concede permisos. Respetar la autorización vigente sin repetir
aprobaciones que ya cubran fases/rutas/efectos concretos; autorización no demuestra
readiness técnica. Las políticas de construcción del kit no son las del consumidor.
Los permisos efectivos provienen de la sesión y sus políticas administradas; las
restricciones del perfil son conductuales y no acreditan aislamiento técnico.

## Carga por decisión

- Preparación y ciclo: [WORKFLOW.md](core/WORKFLOW.md) y
  [PROJECT_CONTEXT.md](core/PROJECT_CONTEXT.md).
- Antes de transicionar: [QUALITY_GATES.md](core/QUALITY_GATES.md).
- Antes de registrar: [EVIDENCE.md](core/EVIDENCE.md).
- Al delegar o transferir propiedad: [HANDOFF.md](core/HANDOFF.md).
- Al reanudar: [RESUMPTION.md](core/RESUMPTION.md).
- Para herramientas: [DETERMINISTIC_VERIFICATION.md](core/DETERMINISTIC_VERIFICATION.md)
  y [contrato técnico de la CLI](references/automation.md).

No generar evidencias ni ejecutar comandos al descubrir/cargar la skill. Antes
de cualquier acción resolver tarea, contrato y autorización; persistir decisiones
antes de transiciones según los contratos. Referenciar eventos/manifiestos
originales en handoffs compactos, sin reconstruir huellas perdidas ni reiniciar
presupuestos al cambiar sesión o participante.

## Perfiles y despacho real

Los perfiles se incorporan manualmente a `.codex/agents/` del consumidor. Leer
el TOML real seleccionado antes del despacho, comprobar que la capacidad nativa
expone el nombre exacto y que la delegación está autorizada. Registrar perfil,
ID real, alcance, estado y entrega. La presencia de archivos en el repositorio
del kit no prueba descubrimiento nativo en la sesión del consumidor.

| Perfil | Entrega y límite de escritura |
| --- | --- |
| `engineering_planner` | Planificación/diagnóstico en conversación; solo lectura, sin ejecutar controles |
| `engineering_architect` | Revisión estática de responsabilidades, contratos y evolución; sin escrituras ni controles |
| `engineering_tdd_guide` | Caracterización y RED; solo pruebas/fixtures/auxiliares expresamente asignados y controles autorizados |
| `engineering_developer` | GREEN y refactor aprobado; solo producción asignada, sin editar pruebas |
| `engineering_code_reviewer` | Revisión estática independiente de corrección/regresión; sin escrituras ni controles |
| `engineering_security_reviewer` | Revisión estática de activos, entradas y límites de confianza; sin escrituras ni controles |

Seleccionar solo los especialistas necesarios. Ninguno de estos seis perfiles
subdelega. El coordinador es el único escritor del registro; revisores y planner
entregan en conversación. Un único escritor por archivo y recurso mutable;
transferir pruebas → producción después de RED aceptado y manifiesto congelado.
Suspender escritores sobre snapshots revisados. Conservar cambios ajenos y
serializar recursos compartidos aunque los archivos sean distintos.

Si la herramienta no expone el perfil exacto o falta permiso, informar y detener
el despacho que lo requiere. Aplicar manualmente un TOML se identifica como
aplicación de instrucciones, no como perfil nativo descubierto. Adoptar un rol
en la misma conversación no crea revisión independiente; una ejecución individual
no satisface independencia obligatoria. No simular agentes con secciones, shells
o procesos paralelos. No reducir el riesgo para eludir un revisor faltante.

## CLI local de lectura

La [CLI](scripts/workflow-tools.mjs) conserva `manifest`, `compare`, `scope` y
`control`; su [suite](scripts/workflow-tools.test.mjs) usa `node:test`. Invocarla
solo tras leer el contrato técnico y verificar permisos/efectos. No ejecuta
comandos descritos en controles ni consulta/termina procesos, no decide gates y
no escribe evidencias. Node.js/Git son dependencias de la herramienta, no del core.

Un código 0 estructural no transforma un control fallido en PASS ni una evidencia
APORTADA en REAL. Comparar entradas originales y entorno; distinguir verificaciones
estáticas, simuladas y realmente ejecutadas. No crear HEAD en un consumidor solo
para satisfacer la limitación de `manifest`; conservar baseline ausente y reportar
el control afectado como no ejecutable con esa herramienta.

## Técnicas opcionales y cierre

ECC puede aportar técnicas si está instalado y es pertinente; no es dependencia
del core ni requisito para esta skill. Resolver skills desde el catálogo real de
la sesión, leer cada `SKILL.md` aplicada y declarar ausencias. Si hace falta
identificar una instalación activa, limitar lectura a su configuración/registro
y subárbol pertinente; una caché no prueba activación. No buscar globalmente ni
instalar, descargar, activar hooks o ejecutar ejemplos por estar recomendados.
Las restricciones del proyecto y del rol prevalecen sobre sugerencias técnicas.

Aplicar Feedback Loop y límites de presupuesto del core ante bloqueadores.
Cambios que amenacen datos existentes requieren autorización específica y evidencia
de preservación/recuperación proporcional; no usar datos reales como fixtures.
El cierre G6 requiere aprobación humana y no concede permisos Git, publicación,
despliegue o una tarea posterior. Conservar los [avisos de procedencia y derechos](NOTICE.md)
en las incorporaciones internas autorizadas; no presumir licencia pública del kit.
