# Visión del producto: GymTracker

**Estado:** borrador de requisitos. **Revisión:** 2. **Fecha:** 2026-12-08.
**Destinatario:** Product Owner y colaboradores de desarrollo.

La creación de estos borradores está autorizada. Las decisiones de producto expresamente aprobadas se registran abajo; los requisitos, reglas y alternativas técnicas siguen sujetos a revisión. Este documento no autoriza implementaciones, migraciones, instalaciones, publicación ni selección definitiva de tecnologías.

## Historial de revisión

| Revisión | Cambio |
| --- | --- |
| 1 | Borradores presentados en conversación; no escritos en el repositorio |
| 2 | RF-010 pasa a Should; se distingue reintento de nueva importación; se divide la aceptación offline y de programas/métricas; se exige modelo de amenazas y respaldo mínimo previo a cambios de esquema; se verifican referencias |

## Visión y propósito

GymTracker permitirá al propietario del proyecto, su pareja y amigos planificar y registrar entrenamientos, conservar resultados y consultar su evolución incluso sin conexión. Progresivamente incorporará cuentas independientes, respaldo remoto, sincronización entre dispositivos y distribución de copias de rutinas y entrenamientos.

El proyecto también permitirá aprender ingeniería de software profesional asistida por agentes: requisitos verificables, cambios pequeños, revisión y protección de datos. La metodología debe ayudar a entregar valor, sin exigir una reescritura ni infraestructura innecesaria para el grupo inicial.

## Decisiones aprobadas por el Product Owner

| ID | Decisión | Procedencia |
| --- | --- | --- |
| DP-001 | Público inicial: propietario del proyecto, pareja y amigos | Contexto aprobado por el PO |
| DP-002 | Distribución como aplicación web y PWA | Contexto aprobado por el PO |
| DP-003 | Toda la actividad de entrenamiento debe funcionar offline | Contexto aprobado por el PO |
| DP-004 | Cuentas independientes, respaldo remoto y sincronización entre dispositivos | Contexto aprobado por el PO |
| DP-005 | Posibilidad de compartir rutinas y entrenamientos | Contexto aprobado por el PO |
| DP-006 | Gestión de programas con ciclos, objetivos y seguimiento avanzado | Contexto aprobado por el PO |
| DP-007 | Conservar registros históricos y permitir modificaciones explícitas | Contexto aprobado por el PO |
| DP-008 | Prioridad inicial: arquitectura y metodología profesional de desarrollo | Contexto aprobado por el PO |
| DP-009 | Intentar persistir cada cambio de sesión y mostrar cuándo queda confirmado; los cambios pendientes pueden perderse ante un cierre abrupto | Respuesta del PO en la revisión 1 |
| DP-010 | Tras la autorización inicial con conexión, permitir acceso offline mediante desbloqueo local | Respuesta del PO en la revisión 1 |
| DP-011 | Compartir una copia independiente del contenido seleccionado | Respuesta del PO en la revisión 1 |

DP-010 no selecciona un mecanismo ni garantiza por sí sola protección criptográfica. El diseño debe evaluarse con un modelo de amenazas; ocultar pantallas mediante un bloqueo visual no protege por sí solo los datos almacenados. La duración de autorización y recuperación permanecen pendientes.

## Perfiles de uso

| Perfil | Necesidad principal |
| --- | --- |
| Persona que entrena | Registrar resultados y continuar sin depender de la red |
| Persona que prepara entrenamiento | Crear o importar rutinas y organizar programas |
| Persona que comparte | Entregar contenido seleccionado sin exponer el resto |
| Propietario / Product Owner | Priorizar necesidades y aceptar entregas |
| Desarrollador o agente colaborador | Trabajar con límites, criterios y evidencia |

Son perfiles de uso, no roles administrativos que deban implementarse dentro de la aplicación.

## Necesidades y problemas

| ID | Necesidad | Procedencia |
| --- | --- | --- |
| N-001 | Evitar perder una sesión al cerrar o recargar | Problema expresado por el usuario |
| N-002 | Reducir el trabajo manual de crear rutinas | Problema expresado por el usuario |
| N-003 | Aprovechar rutinas generadas con ChatGPT | Problema expresado por el usuario |
| N-004 | Conservar resultados históricos fiables y corregibles | DP-007 |
| N-005 | Entrenar sin conexión | DP-003 |
| N-006 | Mantener información privada y disponible entre dispositivos | DP-004 |
| N-007 | Compartir contenido elegido | DP-005 y DP-011 |
| N-008 | Organizar programas, ciclos y objetivos | DP-006 |
| N-009 | Desarrollar con metodología profesional | DP-008 |

La frecuencia y magnitud de las pérdidas y el tiempo dedicado a preparar rutinas no se han medido. No se infieren métricas de negocio a partir del código.

## Situación existente: evidencia estática

| Capacidad o limitación | Evidencia verificada |
| --- | --- |
| React coordina rutinas, sesiones e historial mediante estado local | [src/App.tsx:15](../src/App.tsx#L15) |
| La edición del historial busca la rutina actual o reconstruye una versión mínima | [src/App.tsx:52](../src/App.tsx#L52) |
| El borrador de sesión vive en memoria; se persiste al pulsar Guardar | [src/components/workout-session.tsx:15](../src/components/workout-session.tsx#L15), [guardado:30](../src/components/workout-session.tsx#L30) |
| La sesión filtra ejercicios sin series al guardar y los muestra por posición al editar | [src/components/workout-session.tsx:37](../src/components/workout-session.tsx#L37), [asociación:98](../src/components/workout-session.tsx#L98) |
| IndexedDB usa gym-db, versión 1, sin propiedad por cuenta en los modelos actuales | [src/lib/gym-store.ts:4](../src/lib/gym-store.ts#L4), [src/lib/gym-types.ts:39](../src/lib/gym-types.ts#L39) |
| El historial conserva nombres e IDs, pero no toda la planificación | [src/lib/gym-types.ts:33](../src/lib/gym-types.ts#L33) |
| El progreso selecciona ejercicios predeterminados y asocia por nombre | [src/components/progress-charts.tsx:24](../src/components/progress-charts.tsx#L24), [asociación:50](../src/components/progress-charts.tsx#L50) |
| PWA y base de GitHub Pages configuradas | [vite.config.ts:11](../vite.config.ts#L11), [base:42](../vite.config.ts#L42), [package.json:6](../package.json#L6) |

No se encontraron implementaciones de autoguardado, recuperación, importación, cuentas, respaldo remoto, sincronización, compartición o programas. No se encontraron pruebas automatizadas ni configuración de runner; los scripts no incluyen test ([package.json:7](../package.json#L7)). No se abrió la aplicación ni IndexedDB durante esta revisión: funcionamiento offline, instalación, flujos y correcciones requieren verificación en ejecución.

## Dirección propuesta y medida de valor

Recomendación: avanzar con fundamentos y protección local antes de depender de un backend. Debe existir una capacidad mínima de respaldo recuperable antes de cualquier cambio de esquema que afecte datos existentes; esta puerta no puede posponerse hasta completar la exportación y restauración de uso general.

El primer incremento de valor protegerá sesiones e historial; después se reducirá la creación manual mediante importación. Las cuentas y el servicio remoto no son prerrequisitos para intentar resolver la pérdida de sesiones localmente.

Se propone medir recuperación de versiones confirmadas, fallos de escritura visibles y recuperables, tiempo/pasos de preparación manual frente a importación, cumplimiento offline y ausencia de duplicados o cambios perdidos en escenarios controlados. La utilidad se evaluará con el grupo inicial. No hay metas de adopción, SLA ni línea base aprobados; inicialmente se puede medir manualmente, sin telemetría externa.

Fuera del alcance inicial recomendado: red social, marketplace, generación mediante API de IA y funciones comerciales para gimnasios. Tampoco se proponen microservicios o una reescritura. Las capacidades futuras aprobadas no quedan descartadas por entregarse después.

## Documentos relacionados y límites

- [REQUIREMENTS.md](REQUIREMENTS.md): alcance, prioridades y conectividad.
- [BUSINESS_RULES.md](BUSINESS_RULES.md): lenguaje y reglas preliminares.
- [BACKLOG.md](BACKLOG.md): historias, trazabilidad y criterios pendientes de verificar.
- [ROADMAP.md](ROADMAP.md): etapas, propuestas técnicas y P-001 a P-012 sin resolver.

Se comprobaron las definiciones locales de las skills ECC intent-driven-development y product-lens. Se aplicaron diagnóstico de producto y aceptación verificable; no se requirieron instalaciones ni integraciones opcionales. No se invocó product-capability ni se produjo un contrato técnico de implementación. No se utilizaron subagentes, solicitudes externas ni datos personales. Las tecnologías remotas siguen siendo propuestas.
