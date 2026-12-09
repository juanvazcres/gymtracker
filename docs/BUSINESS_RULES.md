# Glosario y reglas de negocio de GymTracker

**Estado:** borrador de requisitos. **Revisión:** 2. **Fecha:** 2026-12-08.

Las decisiones aprobadas están en [PRODUCT_VISION.md](PRODUCT_VISION.md). El glosario y las reglas identificadas como propuestas no sustituyen las doce decisiones pendientes en [ROADMAP.md](ROADMAP.md). No constituyen un diseño de base de datos.

## Historial de revisión

| Revisión | Cambio |
| --- | --- |
| 1 | Glosario y reglas preliminares presentados en conversación |
| 2 | Se precisan idempotencia frente a copia deliberada, modelo de amenazas, respaldo previo y límites de aceptación offline; se conservan los identificadores |

## Glosario y entidades conceptuales

| Término | Significado propuesto |
| --- | --- |
| Usuario | Persona propietaria de información y permisos |
| Dispositivo autorizado | Instalación o navegador habilitado para acceder a un perfil |
| Ejercicio | Actividad con identidad propia, distinta del nombre visible |
| Rutina | Plantilla de ejercicios y objetivos para una sesión |
| Programa | Organización de rutinas, ciclos y objetivos |
| Ciclo | Periodo o bloque de un programa; estructura y duración pendientes |
| Objetivo | Resultado esperado con medida y condición de evaluación por acordar |
| Sesión de entrenamiento | Ejecución concreta, pendiente o finalizada |
| Serie realizada | Resultado real: peso, unidad, repeticiones, RIR o duración |
| Registro histórico | Información conservada de una sesión realizada |
| Corrección histórica | Modificación explícita de resultados anteriormente registrados |
| Snapshot | Copia contextual de planificación vinculada a una ejecución; mecanismo técnico propuesto |
| Respaldo | Copia recuperable de información; no equivale a sincronización |
| Sincronización | Intercambio y conciliación de cambios entre dispositivos |
| Conflicto | Cambios incompatibles que no se pueden aplicar conjuntamente sin una decisión |
| Paquete de importación | Contenido intercambiable cuya estructura y compatibilidad se pueden verificar |
| Operación de importación | Una confirmación concreta de incorporación, distinta de sus reintentos y de otra confirmación deliberada |
| Copia compartida | Contenido seleccionado que el destinatario incorpora de forma independiente |

Usuario, dispositivo autorizado, ejercicio, rutina, programa, ciclo, objetivo, sesión, serie, registro, respaldo y copia compartida son entidades o conceptos del dominio. No se seleccionan colecciones, tablas, claves físicas o esquemas remotos. Un paquete y una operación son conceptos de intercambio; no obligan a persistirlos como entidades separadas.

## Reglas preliminares

| ID | Regla | Estado / fundamento | Relaciones |
| --- | --- | --- | --- |
| RN-001 | Entrenar sin conexión después de preparar la aplicación; con cuentas, después de habilitar el acceso local correspondiente | DP-003 y DP-010; verificación incremental | RNF-001, RF-013; AC-019, AC-023, AC-024, AC-025, AC-026 |
| RN-002 | Cada cambio de sesión provoca un intento de persistencia cuyo resultado se comunica | DP-009 | RF-002; AC-003, AC-004 |
| RN-003 | Finalizar y descartar son acciones diferentes; descartar requiere confirmación explícita | Propuesta; P-001 y P-002 abiertas | RF-003, RF-004; AC-005, AC-006 |
| RN-004 | Cambiar una rutina no modifica automáticamente los resultados anteriores | Propuesta que desarrolla DP-007 | RF-005; AC-008 |
| RN-005 | Corregir el historial requiere una acción explícita; alcance y trazabilidad de correcciones pendientes | DP-007 y P-003 | RF-005; AC-008 |
| RN-006 | Nombre, posición y número de día no determinan por sí solos la identidad | Propuesta; equivalencia de ejercicios pendiente en P-004 | RF-005, RF-011; AC-008, AC-009 |
| RN-007 | Desconocido, cero y no aplicable son valores distintos | Propuesta; rangos de entrada pendientes | RF-001, RF-005; AC-002, AC-008 |
| RN-008 | Importar planificación no registra series como realizadas | Propuesta | RF-007, RF-008; AC-010 |
| RN-009 | Datos incompatibles o inválidos no producen modificaciones parciales ni silenciosas | Propuesta | RF-006, RF-008, RF-009; AC-007, AC-010 |
| RN-010 | Asignar datos heredados a una cuenta requiere confirmar al propietario | Propuesta | RNF-003, RNF-004; AC-014 |
| RN-011 | Compartir entrega una copia independiente y no expone información adicional | DP-011 | RF-016; AC-017 |
| RN-012 | Cambios del original no actualizan automáticamente la copia recibida | Consecuencia de DP-011 | RF-016; AC-017 |
| RN-013 | Reintentos de una misma finalización, operación de importación o intercambio no duplican efectos; una nueva importación deliberada puede crear otra copia conforme a política explícita pendiente | Propuesta ajustada en revisión 2; no decide combinación/reemplazo de P-010 | RF-004, RF-007, RF-015; AC-006, AC-010, AC-016 |
| RN-014 | No se resuelven conflictos descartando cambios silenciosamente | Propuesta; resolución pendiente en P-007 | RF-015; AC-016 |
| RN-015 | Modificar o borrar planificación no elimina resultados históricos por asociación | Propuesta | RF-005, RF-017; AC-008, AC-018 |
| RN-016 | Antes de compartir se muestran alcance, contenido y destinatarios, cuando el canal los identifique | Propuesta; campos y canal pendientes en P-008 | RF-016; AC-017 |

## Condiciones de seguridad e integridad

Estas condiciones desarrollan requisitos propuestos, sin añadir decisiones de negocio implícitas:

- Desbloqueo local: evaluar activos, adversarios, acceso al dispositivo/navegador, límites de confianza, recuperación y garantías mediante un modelo de amenazas. Un bloqueo exclusivamente visual no garantiza la protección de IndexedDB u otros datos almacenados. No se selecciona todavía PIN, contraseña, cifrado, biometría o proveedor. RF-013, RNF-004 y AC-021 exigen evaluar el mecanismo, no darlo por seguro por mostrar una pantalla bloqueada.
- Respaldo previo: cualquier cambio de esquema que afecte datos existentes exige respaldo mínimo independiente y recuperación ensayada antes de ejecutarse. Esta condición de RF-006, RNF-003 y AC-022 también aplica si la primera evolución de autoguardado necesita cambiar el esquema. No depende de contar con backend o exportación general.
- Persistencia: el éxito corresponde a una versión cuya transacción se confirmó; no a un cambio meramente visible en React. Conexión recuperada no significa respaldo confirmado.
- Planificación y resultados: RF-017 gestiona programas y relaciones con ejecuciones; RF-018 añade métricas avanzadas. Crear un programa no requiere inventar todavía fórmulas de seguimiento.
- Copias: revocar posteriormente acceso al original no retira una copia ya entregada. Se debe comunicar esta consecuencia antes de compartir.
- Offline: cada etapa verifica las capacidades entregadas. Las rutinas y el guardado manual existentes no dependen de incorporar cuentas, importadores o programas para su aceptación inicial.

## Contraste con el código actual

Los tipos actuales son [Exercise:3](../src/lib/gym-types.ts#L3), [WorkoutDay:15](../src/lib/gym-types.ts#L15), [LoggedSet:24](../src/lib/gym-types.ts#L24) y [WorkoutLog:39](../src/lib/gym-types.ts#L39). No incluyen programas, cuentas o modelo de amenazas. El historial usa identificadores y nombres, pero la pantalla relaciona por posición ([src/components/workout-session.tsx:98](../src/components/workout-session.tsx#L98)); su corrección no se afirma como implementada.

No se deducen del código políticas de duración de ciclos, retención, rangos de peso/RIR, equivalencia de ejercicios, conflictos, restauración o acceso. Esas definiciones deben acordarse antes del incremento afectado. Las preguntas P-001 a P-012 permanecen sin resolver.
