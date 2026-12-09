# Roadmap incremental de GymTracker

**Estado:** borrador de requisitos. **Revisión:** 2. **Fecha:** 2026-12-08.

Secuencia recomendada, sin fechas, presupuesto o estimaciones aprobadas. Las decisiones DP-001 a DP-011 se conservan en [PRODUCT_VISION.md](PRODUCT_VISION.md). Requisitos, reglas y pruebas se desarrollan en [REQUIREMENTS.md](REQUIREMENTS.md), [BUSINESS_RULES.md](BUSINESS_RULES.md) y [BACKLOG.md](BACKLOG.md). La creación documental no autoriza implementar ninguna etapa.

## Historial de revisión

| Revisión | Cambio |
| --- | --- |
| 1 | Secuencia, alternativas técnicas y doce preguntas presentadas en conversación |
| 2 | Se antepone respaldo mínimo a cambios de esquema; RF-010 es Should; se divide aceptación de programas/métricas y offline por capacidad; se exige modelo de amenazas y se distingue reintento de nueva importación |

## Puerta previa a cambios de esquema

Antes de cualquier modificación del esquema IndexedDB que afecte datos existentes debe estar disponible y ensayada la capacidad mínima de respaldo/recuperación de RF-006 y AC-022. Debe conservar una copia independiente del almacén a modificar y permitir recuperar el estado previo en un destino vacío y aislado, con valores, IDs y relaciones comprobados. Se verifica antes de cada cambio afectado, incluida la primera evolución de autoguardado si requiere modificar el esquema.

Esta capacidad puede empezar con un procedimiento acotado y documentado. No depende de la interfaz general de exportación/restauración de AC-007, del backend ni de resolver P-010 para combinar datos. Se debe conservar intacta la copia previa y ensayar recuperación ante un fallo de cambio de esquema. Cualquier uso sobre información personal o migración real requiere autorización específica y no forma parte de la documentación actual. La exigencia del proyecto está en [AGENTS.md:80](../AGENTS.md#L80).

## Etapas propuestas

| Etapa | Resultado esperado | Dependencias y puerta de salida |
| --- | --- | --- |
| 0. Fundamentos profesionales | Glosario, requisitos, trazabilidad, revisión y caracterización del comportamiento actual | Revisar documentos; autorizar infraestructura mínima de pruebas sin instalarla implícitamente. AC-001, AC-002 y AC-019. Preparar AC-022 antes de cualquier etapa que cambie el esquema con datos existentes |
| 1. Protección local | Persistencia por cambio, estados de guardado, recuperación y finalización sin duplicados | Resolver lo necesario de P-001/P-002; superar AC-022 antes si cambia el esquema. AC-003 a AC-006 y AC-023. No depende del backend ni de cuentas futuras |
| 2. Integridad y recuperación general | Resultados conservados ante cambios de planificación, progreso por identidad y exportación/restauración de uso general | Resolver P-003/P-004 y P-010 para restauración; AC-007 a AC-009 y AC-024 para las capacidades entregadas. El respaldo mínimo ya debe existir si hubo cambios de esquema |
| 3. Importación de rutinas | Contrato mínimo, validación, compatibilidad, vista previa e importación confirmada; prompts previstos como Should | Aprobar formato, límites de P-012 y política de coincidencias/nueva copia de P-010. AC-010, AC-011 y AC-024. Un aplazamiento del prompt debe justificarse; no bloquea el Must del importador |
| 4. Cuentas y respaldo remoto | Autenticación inicial, desbloqueo offline evaluado, aislamiento y respaldo recuperable | Resolver P-005/P-006, servicio y operación de P-011; modelo de amenazas antes del mecanismo local (AC-021); AC-012 a AC-015 y AC-025; AC-022 antes de cambiar el esquema de datos heredados |
| 5. Sincronización | Intercambio entre dispositivos con reintentos recuperables y conflictos visibles | Identidad, propiedad, contrato remoto y P-007; AC-016. Conservar lo ya entregado offline |
| 6. Compartición | Entregar e incorporar copias independientes | Resolver campos, privacidad y canal de P-008; AC-017. Preparar contenido local sin red; canal remoto solo cuando exista conexión |
| 7. Programas | Programas, ciclos, objetivos y vínculos con ejecuciones | Resolver semántica de P-009 para RF-017; AC-018 y parte de programas de AC-026. No exige métricas avanzadas |
| 8. Seguimiento avanzado | Indicadores y evaluación de objetivos según RF-018 | Resolver fórmulas, periodos, unidades y ausencia de datos de P-009; Should, con AC-020 y parte de métricas de AC-026. No condiciona aceptar la etapa 7 |

Se conservará AC-019 como regresión de los flujos offline existentes. AC-023, AC-024, AC-025 y AC-026 se añaden cuando la capacidad correspondiente esté disponible; no exigen funcionalidades futuras a etapas anteriores. La actualización PWA también debe conservar los datos locales confirmados conforme a AC-002.

El vocabulario de programas se debe revisar pronto para evitar cerrar opciones futuras; esto no obliga a implementar su dominio completo antes del importador inicial de rutinas. Una extensión versionada podrá incorporar programas cuando se definan. Compartir por archivo podría adelantarse si el PO lo prioriza, sin imponer una dependencia remota innecesaria.

MoSCoW por incremento: Must se exige para aceptar la etapa, Should se entrega o se aplaza justificadamente. Backend, cuentas y sincronización son Won't para los incrementos locales iniciales, sin descartar las capacidades aprobadas para etapas posteriores. Red social, marketplace, API de IA y funciones comerciales quedan fuera del alcance inicial recomendado.

## Propuestas técnicas pendientes de aprobación

| Propuesta | Motivo | Decisión necesaria antes de implementarla |
| --- | --- | --- |
| Autoguardado y borradores en IndexedDB | Reducir pérdida sin depender de red | Diseño transaccional, recuperación y evolución compatible; comportamiento por cambio aprobado, mecanismo pendiente |
| Separación entre planificación y ejecución, identidades estables y snapshots | Conservar contexto y resultados | Semántica de identidad, revisiones y datos históricos incompletos |
| Respaldo mínimo previo y exportación/restauración general | Proteger evoluciones y permitir recuperación | Procedimiento mínimo verificable primero; formato, alcance y combinación/reemplazo general después |
| JSON versionado para importación | Intercambio comprobable con asistentes | Contrato, versiones, referencias, límites, unidades y operaciones repetidas; no es formato definitivo aprobado |
| Generador de prompts | Reducir trabajo manual y errores de formato | Contenido compatible con contrato; RF-010 es Should, sin conexión a API de IA |
| Arquitectura Offline-First | Cumplir DP-003 | Fuente de verdad, responsabilidades y contratos locales/remotos; obligación offline aprobada, diseño concreto pendiente |
| Express con TypeScript y MongoDB | Alternativa para servicio y persistencia remota | Comparación proporcionada, alojamiento, costes, seguridad y operación; no seleccionados definitivamente |
| Cola persistente de operaciones | Facilitar reintentos de cambios offline | Garantías, idempotencia, conflictos y eliminaciones |
| Autenticación/autorización y mecanismo de desbloqueo local | Cuentas independientes y acceso offline | Modelo de amenazas y revisión antes de elegir mecanismos; P-005 y P-006 |

La publicación actual solo envía dist mediante gh-pages ([package.json:12](../package.json#L12)); la base es /gymtracker/ ([vite.config.ts:42](../vite.config.ts#L42)). Un servicio remoto exige un entorno adicional cuya elección sigue abierta. No se justifican microservicios, monorepos, nuevos frameworks o estado global por anticipación.

## Riesgos, evidencia y tratamiento

| Riesgo | Evidencia o condición | Tratamiento propuesto |
| --- | --- | --- |
| Pérdida del borrador al cerrar | Estado React en [workout-session.tsx:15](../src/components/workout-session.tsx#L15); guardado manual en [línea 30](../src/components/workout-session.tsx#L30) | Persistencia por cambio, recuperación y límite explícito de última versión confirmada |
| Asociaciones históricas incorrectas | Filtrado al guardar en [workout-session.tsx:37](../src/components/workout-session.tsx#L37) y asociación por posición en [línea 98](../src/components/workout-session.tsx#L98) | Caracterizar el caso A/B y preservar identidad/contexto sin inventar datos ausentes |
| Éxito aparente o escrituras fuera de orden | Rutinas actualizan React antes de esperar escritura en [App.tsx:96](../src/App.tsx#L96) | Confirmaciones por versión y pruebas de error, retraso y orden |
| Evolución destructiva del esquema | Versión 1 y creación de stores en [gym-store.ts:8](../src/lib/gym-store.ts#L8) | Puerta AC-022 previa, copia independiente, recuperación ensayada y autorización |
| Almacenamiento borrado o denegado | Riesgo de persistencia local; no ensayado con información personal | Límites explícitos y copias verificables; no prometer recuperación sin respaldo |
| Datos heredados atribuidos a otra cuenta | Modelo actual sin propietario en [gym-types.ts:39](../src/lib/gym-types.ts#L39) | Asignación explícita al incorporar cuentas y aislamiento |
| Desbloqueo que solo oculta datos | Diseño aún inexistente; riesgo por evaluar | Modelo de amenazas AC-021; bloqueo visual no garantiza protección del almacenamiento |
| Revocación emitida mientras no hay red | No se puede conocer hasta comunicar con el servicio | Definir política y límites mediante P-005; no prometer revocación remota instantánea offline |
| Duplicados y conflictos remotos | Capacidad futura | Idempotencia de operación, conservación de alternativas y P-007; no decidir última escritura gana silenciosamente |
| Importación malformada o copia deliberada confundida con reintento | Capacidad futura | Contrato validado, vista previa y política explícita P-010/P-012; misma operación y nueva operación distintas |
| Compartir información no elegida | Capacidad futura | Selección, vista previa, permisos y prueba de paquete |
| Actualización PWA durante entrenamiento | autoUpdate configurado en [vite.config.ts:12](../vite.config.ts#L12) | Ensayar conservación de datos confirmados y reapertura con la nueva versión |

Estos riesgos derivan de inspección estática o capacidades propuestas; no son reproducciones dinámicas ni incidentes confirmados en los datos del usuario.

## Doce decisiones pendientes del Product Owner

Se conservan los identificadores y las preguntas de la revisión 1. Ninguna se resuelve arbitrariamente con esta documentación; deben decidirse antes del incremento afectado.

| ID | Decisión pendiente | Bloquea |
| --- | --- | --- |
| P-001 | ¿Se permiten varias sesiones pendientes simultáneas y cómo se descartan? | Recuperación y finalización |
| P-002 | ¿Qué constituye finalizar: se permiten sesiones vacías o parcialmente completadas? | Validación de sesión |
| P-003 | ¿Qué datos pueden corregirse históricamente y se necesita conservar versiones anteriores? | Corrección histórica |
| P-004 | ¿Cuándo un ejercicio es el mismo tras cambios de nombre, equipo o modalidad? | Identidad y continuidad del progreso |
| P-005 | ¿Qué duración de autorización offline y recuperación de desbloqueo se aceptan? | Seguridad del acceso local |
| P-006 | ¿Cómo se tratan cierre de sesión, dispositivo compartido y cambios aún sin sincronizar? | Cuentas y protección de pendientes |
| P-007 | ¿Quién resuelve conflictos y cómo se concilian edición y eliminación concurrentes? | Sincronización |
| P-008 | ¿Qué campos históricos pueden compartirse y por qué canal se entrega la copia? | Compartición |
| P-009 | ¿Qué definen programa, ciclo, objetivo y sus métricas iniciales? | Gestión de programas y, por separado, seguimiento avanzado |
| P-010 | ¿Restaurar combina o reemplaza y cómo se tratan coincidencias? | Restauración y política explícita de coincidencias/copias en nuevas importaciones deliberadas |
| P-011 | ¿Qué presupuesto, alojamiento, navegadores y dispositivos se soportarán? | Selección técnica y criterios operativos |
| P-012 | ¿Qué tamaño de importación, volúmenes de datos y metas de rendimiento se esperan? | Límites y medición |

## Verificación, permisos y límites

Antes de cada etapa: aprobar decisiones bloqueantes, criterios e implementación concreta; autorizar dependencias o servicios necesarios según [AGENTS.md:119](../AGENTS.md#L119). Después: revisar evidencia de los criterios y regresión de capacidades ya entregadas. No se marca una etapa completada por tener un documento o una declaración sin pruebas.

Para esta entrega solo se autoriza crear los cinco borradores de revisión 2, comprobar identificadores, trazabilidad, referencias y Git. No se ejecutan criterios funcionales, migraciones, acceso a información personal ni solicitudes externas. No se instala infraestructura de pruebas. No se autoriza commit, push, despliegue o selección definitiva de Express, MongoDB u otras alternativas pendientes. Tras la documentación se detiene el trabajo y se solicita autorización para cualquier actividad adicional.
