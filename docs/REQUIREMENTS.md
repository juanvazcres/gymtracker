# Requisitos de GymTracker

**Estado:** borrador de requisitos. **Revisión:** 2. **Fecha:** 2026-12-08.

La escritura está autorizada, pero no convierte las propuestas en decisiones definitivas ni autoriza implementación. Las decisiones aprobadas DP-001 a DP-011 y necesidades N-001 a N-009 se definen en [PRODUCT_VISION.md](PRODUCT_VISION.md). Las doce preguntas del PO permanecen abiertas en [ROADMAP.md](ROADMAP.md).

## Historial de revisión

| Revisión | Cambio |
| --- | --- |
| 1 | Propuesta conversacional de requisitos |
| 2 | RF-010 cambia a Should; se precisan importación repetida, aceptación incremental offline, programas frente a métricas, modelo de amenazas y respaldo previo a cambios de esquema; referencias verificadas |

## Alcance y prioridades

Se propone evolucionar la aplicación existente sin perder funcionalidad ni datos. Los contratos definitivos, mecanismos de almacenamiento y acceso, formato de importación y tecnologías remotas requieren decisiones posteriores.

MoSCoW se aplica a cada incremento: **Must**, necesario para aceptarlo; **Should**, previsto salvo aplazamiento justificado; **Could**, opcional; **Won't en ese incremento**, excluido temporalmente. No implica abandonar capacidades aprobadas. RF-010 es Should, no opcional por defecto. Una aprobación documental no cambia el estado de implementación ni equivale a evidencia de verificación.

## Requisitos funcionales

| ID | Comportamiento requerido propuesto | Estado estático actual | MoSCoW / incremento |
| --- | --- | --- | --- |
| RF-001 | Conservar gestión de rutinas, sesiones, historial y progreso existentes | Implementado con riesgos | Must / todos |
| RF-002 | Intentar persistir cada cambio de sesión y distinguir pendiente, confirmado y error | Ausente | Must / protección local |
| RF-003 | Detectar y recuperar sesiones pendientes tras reapertura | Ausente | Must / protección local |
| RF-004 | Finalizar una sesión sin duplicarla ni eliminar prematuramente su borrador | Guardado manual parcial | Must / protección local |
| RF-005 | Conservar resultados ante cambios de planificación y permitir correcciones históricas explícitas | Parcial, con riesgos | Must / integridad histórica |
| RF-006 | Exportar y restaurar información con validación y confirmación; disponer primero de respaldo mínimo recuperable antes de alterar el esquema que afecte datos existentes | Ausente | Must / puerta previa al primer cambio de esquema; función general en recuperación |
| RF-007 | Importar rutinas generadas por asistentes mediante un formato documentado | Ausente | Must / importación |
| RF-008 | Validar importaciones, explicar errores y previsualizar antes de confirmar | Ausente | Must / importación |
| RF-009 | Reconocer versiones y rechazar formatos incompatibles sin alterar datos | Ausente | Must / importación |
| RF-010 | Generar instrucciones o prompts compatibles con la importación, sin envío automático a ChatGPT | Ausente | Should / importación |
| RF-011 | Mantener continuidad del progreso para ejercicios personalizados y renombrados | Parcial | Must / integridad histórica |
| RF-012 | Proporcionar cuentas independientes e inicio de sesión con conexión | Ausente | Must / cuentas |
| RF-013 | Permitir acceso offline autorizado mediante desbloqueo local evaluado con un modelo de amenazas | Ausente | Must / cuentas |
| RF-014 | Respaldar y recuperar remotamente información propia, identificando el alcance confirmado | Ausente | Must / respaldo |
| RF-015 | Sincronizar dispositivos y mostrar cambios pendientes, errores y conflictos | Ausente | Must / sincronización |
| RF-016 | Compartir e incorporar copias independientes del contenido elegido | Ausente | Must / compartición |
| RF-017 | Gestionar programas, ciclos y objetivos y relacionar sesiones realizadas con su planificación | Ausente | Must / programas |
| RF-018 | Presentar métricas avanzadas de seguimiento con fórmulas y periodos acordados | Ausente | Should / seguimiento avanzado |

RF-017 no exige implementar las métricas avanzadas de RF-018 para ser aceptado. La importación inicial comprende rutinas: los programas completos necesitarán una extensión compatible cuando su dominio esté definido. Un reintento de la misma operación de importación no debe duplicar; una nueva importación deliberada puede generar otra copia según una política explícita aún por aprobar, sin decidir entre combinación y reemplazo.

## Requisitos no funcionales

| ID | Requisito propuesto | Evidencia esperada |
| --- | --- | --- |
| RNF-001 | Independencia de red para entrenamiento | Pruebas offline por capacidad entregada, sin llamadas necesarias para completar el flujo |
| RNF-002 | Confirmación veraz de persistencia | Guardado local anunciado solo tras confirmar la transacción de esa versión; estado remoto separado |
| RNF-003 | Integridad, compatibilidad y recuperación | Valores, identidades y relaciones conservados; respaldo y restauración ensayados antes de cambios de esquema |
| RNF-004 | Aislamiento por usuario y protección según amenazas acordadas | Denegación local/remota de acceso ajeno y modelo de amenazas del desbloqueo; bloqueo visual insuficiente por sí solo |
| RNF-005 | Recuperación ante errores | Fallo visible, conservación de lo recuperable y reintento sin duplicar efectos |
| RNF-006 | Uso móvil y accesibilidad | Flujos esenciales con teclado, nombres accesibles y controles utilizables en dispositivos acordados |
| RNF-007 | Desarrollo verificable | Requisitos, evidencias y revisión conforme a AGENTS.md antes de integrar |
| RNF-008 | Compatibilidad PWA y publicación | Instalación, apertura offline, actualización y base /gymtracker/ verificadas |
| RNF-009 | Rendimiento proporcionado al producto | Dispositivos, volúmenes y umbrales acordados antes de aceptar afirmaciones de rendimiento |

No hay SLA, límites, retención, proveedor de identidad o garantías criptográficas aprobados. P-005, P-006, P-011 y P-012 condicionan su definición. Una interfaz bloqueada no impide necesariamente leer IndexedDB desde el navegador o el dispositivo; la protección real debe justificarse frente a los adversarios y accesos definidos en el modelo de amenazas (AC-021).

## Operaciones y conectividad objetivo

Esta tabla describe capacidades objetivo, no capacidades ya verificadas. Las puertas offline se aplican por etapas según AC-019 y AC-023 a AC-026; no se exige una funcionalidad futura para aceptar una etapa anterior.

| Operación | Offline | Condición / conexión necesaria |
| --- | --- | --- |
| Consultar/editar rutinas y planes disponibles localmente | Sí | Planes avanzados solo cuando se entreguen |
| Iniciar, registrar y finalizar sesiones | Sí | Aplicación preparada y datos locales disponibles |
| Autoguardar y recuperar sesiones | Sí | Cuando se entregue protección local |
| Consultar/corregir historial y ver progreso local | Sí | Datos disponibles y funcionalidad correspondiente entregada |
| Importar archivo o texto disponible localmente | Sí | Cuando se entregue importación |
| Exportar/restaurar archivos locales | Sí | Respaldo mínimo antes de cambios de esquema; función general después |
| Crear y copiar un prompt con información local | Sí | Cuando se entregue RF-010; sin envío externo |
| Desbloquear perfil previamente autorizado | Sí | Según política aún pendiente de autorización local |
| Crear cuenta o autorizar inicialmente un dispositivo | No | Requiere servicio remoto y conexión |
| Recuperar credenciales o conocer revocaciones remotas nuevas | No | Requiere conexión |
| Ejecutar respaldo/sincronización remotos | No | Se conservan los cambios locales mientras no hay red |
| Preparar una copia para compartir | Sí | Cuando se entregue compartición |
| Transferir una copia mediante servicio remoto | No | Requiere conexión; canal pendiente |
| Incorporar una copia previamente recibida en archivo | Sí | Requiere importador compatible |
| Usar ChatGPT como servicio externo | No | Fuera de la actividad esencial de entrenamiento de GymTracker |

Offline no significa conocer cambios remotos aún no transferidos ni revocaciones recién emitidas. La autenticación inicial con conexión no debe transformarse en una dependencia de red para cada entrenamiento.

## Protección de datos: condiciones propuestas

- Mostrar confirmación local y remota como estados diferentes. Se puede recuperar la última versión local confirmada, no prometer persistencia de cambios aún pendientes al cerrar abruptamente.
- No depender exclusivamente de eventos de cierre para conservar sesiones. Evitar que una escritura antigua completada tarde sustituya una versión más reciente.
- Antes de cualquier modificación del esquema que afecte datos existentes: respaldo mínimo independiente del almacén a modificar, ensayo de recuperación en aislamiento, verificación de valores/IDs/relaciones y autorización específica. RF-006 y AC-022 son una puerta previa, no una entrega aplazable al backend.
- El respaldo mínimo puede ser un procedimiento acotado y documentado de copia/restauración; no exige completar la interfaz de exportación general ni resolver P-010. Debe permitir recuperar el estado anterior en un destino vacío y conservar intacta la copia original.
- Importaciones, restauraciones y asignación de cuenta no reemplazan información silenciosamente. P-010 permanece abierta para el tratamiento general de coincidencias.
- Cambios de cuenta, errores remotos y actualizaciones PWA no descartan pendientes sin una política explícita; P-006 no queda resuelta por esta condición.
- Ninguna persistencia local garantiza recuperación si el almacenamiento se borra y no existe una copia recuperable.

## Contexto y verificación

El esquema vigente está en [src/lib/gym-store.ts:8](../src/lib/gym-store.ts#L8), el guardado manual en [src/components/workout-session.tsx:30](../src/components/workout-session.tsx#L30) y la actualización de rutinas en [src/App.tsx:96](../src/App.tsx#L96). AGENTS.md exige respaldo antes de migrar ([AGENTS.md:80](../AGENTS.md#L80)). Son hechos inspeccionados, no decisiones de negocio deducidas ni pruebas en ejecución.

La matriz completa y los criterios se mantienen en [BACKLOG.md](BACKLOG.md); su estado es pendiente de verificación funcional. La incorporación de herramientas de pruebas y cualquier dependencia requerirán autorización posterior. Este cambio solo documenta requisitos.
