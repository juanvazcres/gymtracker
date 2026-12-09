# Backlog y trazabilidad de GymTracker

**Estado:** borrador de requisitos. **Revisión:** 2. **Fecha:** 2026-12-08.

Historias y criterios propuestos; todas las verificaciones funcionales están **pendientes**. La autorización para documentar no autoriza implementar. Las necesidades y decisiones aprobadas se definen en [PRODUCT_VISION.md](PRODUCT_VISION.md), los requisitos y prioridades en [REQUIREMENTS.md](REQUIREMENTS.md) y las doce decisiones pendientes en [ROADMAP.md](ROADMAP.md).

## Historial de revisión

| Revisión | Cambio |
| --- | --- |
| 1 | HU-001 a HU-018 y AC-001 a AC-019 propuestos en conversación |
| 2 | AC-010 distingue reintentos y nuevas importaciones; AC-011 pasa a Should; AC-018 se limita a RF-017; AC-019 se limita al offline existente; se añaden HU-019 y AC-020 a AC-026 y se actualiza la trazabilidad |

## Épicas

| ID | Épica |
| --- | --- |
| EP-001 | Fundamentos de desarrollo y regresión |
| EP-002 | Conservación y recuperación local |
| EP-003 | Integridad histórica y progreso |
| EP-004 | Importación asistida por IA |
| EP-005 | Cuentas, privacidad y respaldo |
| EP-006 | Sincronización entre dispositivos |
| EP-007 | Compartición de copias |
| EP-008 | Programas, ciclos y objetivos |

## Historias y matriz de trazabilidad

Cada fila define una historia y sus relaciones. Las prioridades se aplican al incremento indicado en REQUIREMENTS.md. Los criterios offline posteriores solo son exigibles al entregar la capacidad correspondiente: no condicionan etapas anteriores a funcionalidades futuras.

| Necesidad | Épica | Historia | Historia de usuario | Requisitos | Criterios | Prioridad |
| --- | --- | --- | --- | --- | --- | --- |
| N-009 | EP-001 | HU-001 | Como colaborador, quiero criterios y verificaciones para entregar cambios revisables | RNF-007 | AC-001 | Must |
| N-005, N-009 | EP-001 | HU-002 | Como usuario, quiero conservar los flujos existentes y la PWA | RF-001, RNF-006, RNF-008, RNF-009 | AC-002, AC-019 | Must |
| N-001 | EP-002 | HU-003 | Como persona que entrena, quiero conocer si mis cambios quedaron guardados | RF-002, RNF-002, RNF-005 | AC-003, AC-004, AC-023 | Must |
| N-001 | EP-002 | HU-004 | Como persona que entrena, quiero retomar una sesión interrumpida | RF-003, RNF-003 | AC-005, AC-023 | Must |
| N-001 | EP-002 | HU-005 | Como usuario, quiero finalizar una sesión una sola vez | RF-004 | AC-006, AC-023 | Must |
| N-001, N-006 | EP-002 | HU-006 | Como propietario, quiero respaldar y recuperar mi información antes de arriesgarla y disponer después de exportación/restauración general | RF-006, RNF-003 | AC-007, AC-022, AC-024 | Must |
| N-004 | EP-003 | HU-007 | Como usuario, quiero conservar resultados al modificar rutinas y corregirlos explícitamente | RF-005, RNF-003 | AC-008 | Must |
| N-004 | EP-003 | HU-008 | Como usuario, quiero ver progreso de mis ejercicios aunque cambien de nombre | RF-011 | AC-009 | Must |
| N-002, N-003 | EP-004 | HU-009 | Como usuario, quiero revisar e importar una rutina generada por IA | RF-007, RF-008, RF-009 | AC-010, AC-024 | Must |
| N-003 | EP-004 | HU-010 | Como usuario, quiero obtener instrucciones compatibles para pedir una rutina | RF-010 | AC-011, AC-024 | Should |
| N-005, N-006 | EP-005 | HU-011 | Como usuario, quiero acceder a mi cuenta y desbloquearla offline con garantías evaluadas | RF-012, RF-013, RNF-004 | AC-012, AC-021, AC-025 | Must |
| N-006 | EP-005 | HU-012 | Como usuario, quiero que otras cuentas no puedan acceder a mis datos | RNF-004 | AC-013, AC-021 | Must |
| N-006 | EP-005 | HU-013 | Como usuario existente, quiero conservar y asignar mis datos al incorporar cuentas | RNF-003, RNF-004 | AC-014, AC-022 | Must |
| N-006 | EP-005 | HU-014 | Como usuario, quiero recuperar un respaldo remoto confirmado | RF-014 | AC-015 | Must |
| N-005, N-006 | EP-006 | HU-015 | Como usuario, quiero conciliar cambios entre dispositivos sin duplicados ni pérdidas silenciosas | RF-015, RNF-005 | AC-016 | Must |
| N-007 | EP-007 | HU-016 | Como usuario, quiero entregar solo una copia del contenido elegido | RF-016, RNF-004 | AC-017 | Must |
| N-008 | EP-008 | HU-017 | Como usuario, quiero organizar programas, ciclos y objetivos y vincular las sesiones realizadas | RF-017 | AC-018, AC-026 | Must |
| N-005 | Transversal | HU-018 | Como persona que entrena, quiero completar offline las capacidades disponibles en cada etapa | RNF-001 | AC-019, AC-023, AC-024, AC-025, AC-026 | Must por capacidad entregada |
| N-008 | EP-008 | HU-019 | Como usuario, quiero evaluar objetivos con métricas avanzadas explícitamente acordadas | RF-018 | AC-020, AC-026 | Should |

## Condiciones comunes de verificación

Todos los criterios usan datos sintéticos, perfiles/bases aislados y servicios de prueba autorizados cuando correspondan. No se usan entrenamientos personales, cuentas reales o producción. Las herramientas aún no están seleccionadas ni instaladas; las pruebas descritas son evidencia futura, no comprobaciones superadas.

Cada criterio incluye escenario, acción, resultado, efectos prohibidos y método. Must significa obligatorio en el incremento afectado; Should requiere entrega o aplazamiento justificado. Los requisitos Must no dependen de aceptar antes un Should de una capacidad distinta. Las preguntas del PO no se resuelven por ejemplos de prueba.

## Criterios de aceptación

### AC-001: Entregas revisables

- **Dado:** un cambio propuesto dentro de un incremento.
- **Cuando:** se prepara para revisión.
- **Entonces:** identifica requisitos, riesgos, criterios, resultados de controles y permisos necesarios conforme a AGENTS.md.
- **No debe:** declarar verificado lo que carezca de evidencia ni ampliar el alcance autorizado.
- **Verificación:** revisión de una entrega de ejemplo y checklist de [AGENTS.md:34](../AGENTS.md#L34).
- **Prioridad:** Must. **Estado:** pendiente.

### AC-002: Preservar flujos y calidad de uso

- **Dado:** los flujos existentes y el conjunto de dispositivos acordado para la etapa.
- **Cuando:** se ejecutan después de un cambio.
- **Entonces:** rutinas, sesiones, historial y progreso mantienen su comportamiento aprobado; se completan los flujos esenciales con teclado, nombres accesibles y controles utilizables. Se verifica instalación, actualización y base PWA, incluida la conservación de datos locales confirmados durante actualización y reapertura.
- **No debe:** introducir regresiones aceptadas implícitamente ni afirmar cumplimiento de rendimiento sin entorno y umbral acordados en P-011 y P-012.
- **Verificación:** regresión E2E, revisión manual móvil/accesible y comprobación PWA; medición cuando se hayan aprobado las condiciones. Hasta entonces el rendimiento se declara pendiente.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-003: Confirmación local por versión

- **Dado:** una modificación de sesión con escritura pendiente.
- **Cuando:** se confirma la transacción local de esa versión.
- **Entonces:** se muestra guardada localmente y se recupera esa versión tras recargar.
- **No debe:** mostrar persistencia antes de confirmar ni confundirla con respaldo remoto. Una escritura antigua no sustituye una versión más reciente confirmada.
- **Verificación:** integración de persistencia con escrituras retrasadas/fuera de orden y E2E de recarga.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-004: Fallo de escritura visible y recuperable

- **Dado:** un cambio pendiente y una versión anterior confirmada.
- **Cuando:** la escritura falla por cuota o aborto.
- **Entonces:** se informa del fallo, se conserva en memoria lo recuperable y se permite reintentar; la versión confirmada previa sigue recuperable.
- **No debe:** mostrar éxito ni prometer conservar cambios pendientes después de un cierre abrupto.
- **Verificación:** inyección de fallos de escritura y revisión de mensajes/reintentos.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-005: Recuperar o descartar una sesión pendiente

- **Dado:** una sesión pendiente con cambios locales confirmados.
- **Cuando:** se reabre la aplicación y, si existen cuentas, se habilita el acceso local correspondiente.
- **Entonces:** se ofrece recuperar sus ejercicios y series exactos; descartar requiere confirmación y cancelar conserva el borrador.
- **No debe:** crear una sesión finalizada ni descartar automáticamente la información. La política de múltiples pendientes sigue en P-001.
- **Verificación:** E2E de cierre/reapertura y descarte cancelado.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-006: Finalización sin duplicados

- **Dado:** un borrador que cumple las reglas de finalización que se acuerden en P-002.
- **Cuando:** se finaliza repetidamente o se interrumpe la operación.
- **Entonces:** queda una sola sesión finalizada o un borrador recuperable.
- **No debe:** eliminar la única copia confirmada antes de completar la finalización ni duplicar la sesión por doble activación.
- **Verificación:** integración con interrupciones en puntos de escritura y E2E de doble activación.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-007: Exportación y restauración general

- **Dado:** un conjunto exportable y un destino vacío, o un destino con coincidencias sujetas a P-010.
- **Cuando:** se exporta y se confirma una restauración compatible.
- **Entonces:** se conservan valores, identidades y relaciones; el alcance y los conflictos se previsualizan conforme a la política aprobada.
- **No debe:** mutar ante cancelación, archivo inválido o versión incompatible ni reemplazar datos silenciosamente.
- **Verificación:** comparación de ida y vuelta, archivos inválidos y restauración con conflictos una vez decidida P-010.
- **Prioridad:** Must en recuperación general. **Estado:** pendiente. El respaldo previo a un cambio de esquema se exige antes mediante AC-022.

### AC-008: Historial independiente de cambios de planificación

- **Dado:** una sesión parcial y una rutina después renombrada, reordenada o eliminada.
- **Cuando:** se consulta el historial o se confirma una corrección explícita.
- **Entonces:** las series permanecen asociadas a sus ejercicios y solo cambian los resultados editados explícitamente; los valores desconocidos no se convierten silenciosamente en cero o no aplicable.
- **No debe:** reescribir resultados por modificar planificación ni inventar contexto histórico inexistente. El alcance y la trazabilidad de correcciones dependen de P-003 y la equivalencia de P-004.
- **Verificación:** integración y E2E, incluyendo rutina A/B con registro solo de B y registros heredados incompletos.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-009: Continuidad de progreso por identidad

- **Dado:** un ejercicio personalizado con resultados y otro homónimo de identidad diferente según las reglas aprobadas en P-004.
- **Cuando:** se renombra el primero.
- **Entonces:** conserva su continuidad de progreso sin mezclarse con el homónimo.
- **No debe:** perder resultados por usar el nombre visible como única referencia.
- **Verificación:** selección y cálculo con identidades distintas y nombres repetidos.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-010: Importación validada y distinción de operaciones [revised]

- **Dado:** un paquete válido, inválido o de versión desconocida y una operación concreta de importación.
- **Cuando:** se valida, previsualiza y confirma, se reintenta accidentalmente esa operación o se solicita deliberadamente una nueva importación del mismo contenido.
- **Entonces:** solo la operación compatible confirmada incorpora lo previsualizado; los reintentos accidentales de esa misma operación no generan duplicados. Una nueva importación deliberada puede crear otra copia únicamente conforme a una política explícita aprobada, comunicada antes de confirmar.
- **No debe:** dejar cambios parciales al fallar/cancelar, ejecutar código del paquete, registrar planificación como resultados reales ni interpretar por sí solo contenido idéntico como prueba de duplicado accidental. No se decide aquí la política de combinación/reemplazo de P-010.
- **Verificación:** fixtures válidos/inválidos, versiones incompatibles, referencias rotas, límites acordados en P-012, doble activación, respuesta perdida y nueva operación deliberada; integración de persistencia y revisión UX.
- **Prioridad:** Must. **Estado:** pendiente; contrato y política deben aprobarse antes de implementar.

### AC-011: Prompts compatibles [revised]

- **Dado:** opciones locales de preparación de rutina y un formato de importación documentado.
- **Cuando:** se genera un prompt.
- **Entonces:** describe el formato soportado y puede copiarse sin conexión.
- **No debe:** enviar datos a ChatGPT ni garantizar que una respuesta externa vaya a superar la validación.
- **Verificación:** prueba local y revisión del prompt contra el contrato de importación.
- **Prioridad:** Should, importante en importación; exige entrega o aplazamiento justificado, no se considera Could. **Estado:** pendiente.

### AC-012: Autorización inicial y desbloqueo local

- **Dado:** un dispositivo autorizado online y la política de acceso local aprobada después de resolver P-005 y P-006.
- **Cuando:** se intenta habilitar el acceso sin conexión.
- **Entonces:** un desbloqueo válido permite entrenar y uno inválido no da acceso mediante la aplicación; un dispositivo nuevo requiere autorización online.
- **No debe:** presentar esta prueba de interfaz como prueba suficiente de protección de los datos almacenados; también se exige AC-021.
- **Verificación:** E2E de autorización inicial, desbloqueos válidos/inválidos y revisión del mecanismo elegido conforme al modelo de amenazas.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-013: Aislamiento entre usuarios

- **Dado:** dos usuarios con información y cambios pendientes diferentes.
- **Cuando:** cambian de perfil o solicitan información ajena localmente o al servicio.
- **Entonces:** se deniega acceso no autorizado según las garantías definidas en AC-021 y la autorización remota; las operaciones pendientes conservan su propietario.
- **No debe:** exponer información ajena en interfaz, respuestas, cachés accesibles según el modelo acordado o atribuir pendientes al siguiente usuario. No se decide el descarte/cierre de P-006.
- **Verificación:** integración de autorización y pruebas de cambio de cuenta, inspección local y revisión de amenazas.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-014: Incorporación de datos heredados a cuentas

- **Dado:** una base heredada respaldada conforme a AC-022 y una cuenta seleccionada.
- **Cuando:** se confirma explícitamente la incorporación a esa cuenta.
- **Entonces:** se conservan registros y relaciones y se asignan solo al propietario confirmado.
- **No debe:** vincularse automáticamente a la primera cuenta ni destruir/duplicar el origen ante fallo o repetición.
- **Verificación:** ensayo de migración en copias sintéticas, interrupciones, repetición y recuperación del estado anterior.
- **Prioridad:** Must. **Estado:** pendiente; no autoriza ejecutar una migración.

### AC-015: Respaldo remoto recuperable

- **Dado:** información local propia y conexión a un servicio de prueba autorizado.
- **Cuando:** el servicio confirma el respaldo.
- **Entonces:** se identifica su alcance y se puede restaurar en otro entorno autorizado conservando los datos respaldados.
- **No debe:** anunciar respaldo ante un fallo ni eliminar la copia local por fallar el servicio.
- **Verificación:** integración con servicio de prueba y restauración independiente comparada con el origen sintético.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-016: Sincronización sin pérdida silenciosa

- **Dado:** dos dispositivos con cambios offline y la política de conflictos que se acuerde en P-007.
- **Cuando:** reconectan y reintentan intercambios.
- **Entonces:** los cambios no conflictivos convergen una vez; los incompatibles conservan alternativas y muestran un conflicto hasta su resolución conforme a la política aprobada.
- **No debe:** descartar versiones silenciosamente, duplicar efectos o resucitar una eliminación por recibir tarde un cambio antiguo.
- **Verificación:** integración con desconexiones, respuesta perdida, orden invertido y ediciones/eliminaciones concurrentes.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-017: Copias compartidas seleccionadas

- **Dado:** contenido seleccionado y un canal con permisos definidos al resolver P-008.
- **Cuando:** se previsualiza, confirma y entrega la copia.
- **Entonces:** incluye solo lo autorizado y elegido; al incorporarse es independiente y se comunica que no puede retirarse una copia ya entregada mediante revocación del original.
- **No debe:** propagar cambios del original ni información no elegida o credenciales.
- **Verificación:** intercambio entre dos usuarios de prueba e inspección del paquete y de los mensajes previos a la confirmación.
- **Prioridad:** Must. **Estado:** pendiente.

### AC-018: Gestión de programas sin exigir métricas avanzadas [revised]

- **Dado:** definiciones de programa, ciclo y objetivo aprobadas para RF-017 mediante P-009.
- **Cuando:** se crea o modifica una planificación y se registra una sesión relacionada.
- **Entonces:** se conservan los vínculos entre programa, ciclo, objetivo, rutina y ejecución según las reglas acordadas.
- **No debe:** reescribir resultados anteriores al cambiar objetivos ni condicionar la aceptación de RF-017 a fórmulas o métricas avanzadas de RF-018.
- **Verificación:** integración del dominio y aceptación del PO de las relaciones de planificación/ejecución.
- **Prioridad:** Must para RF-017. **Estado:** pendiente hasta definir el dominio; métricas separadas en AC-020.

### AC-019: Offline de las capacidades existentes [revised]

- **Dado:** la aplicación preparada con rutinas y registros sintéticos locales, sin requerir cuentas ni capacidades futuras.
- **Cuando:** se deshabilita la red, incluida una reapertura en frío.
- **Entonces:** se pueden consultar/editar rutinas, iniciar/registrar/guardar manualmente una sesión, consultar/corregir historial y ver el progreso disponible; los datos guardados se conservan tras recargar.
- **No debe:** requerir autoguardado, recuperación, importador, cuentas, programas o métricas futuras para aceptar esta etapa, ni introducir una dependencia de red en estos flujos.
- **Verificación:** E2E offline y regresión de los flujos existentes con aplicación previamente cacheada. La corrección de integridad se valida además en AC-008.
- **Prioridad:** Must desde la regresión inicial y en etapas posteriores. **Estado:** pendiente.

### AC-020: Métricas avanzadas de objetivos

- **Dado:** programas disponibles y fórmulas, periodos, unidades y tratamiento de datos ausentes aprobados para RF-018 mediante P-009.
- **Cuando:** se evalúa un objetivo con un conjunto de resultados conocidos.
- **Entonces:** el indicador coincide con el cálculo esperado y permite identificar qué datos/periodo se usaron; una corrección histórica se refleja según la fórmula acordada.
- **No debe:** inventar fórmulas de negocio, confundir objetivos con resultados realizados ni bloquear la aceptación independiente de RF-017.
- **Verificación:** pruebas de cálculo con datos sintéticos y aceptación del PO de los indicadores.
- **Prioridad:** Should para RF-018. **Estado:** pendiente.

### AC-021: Evaluación de amenazas del desbloqueo y datos locales

- **Dado:** DP-010 y un mecanismo de desbloqueo candidato, aún sin selección definitiva.
- **Cuando:** se evalúa su diseño antes de implementarlo.
- **Entonces:** se documentan activos, adversarios, accesos al navegador/dispositivo, límites de confianza, credenciales, datos almacenados, recuperación, garantías y riesgos residuales; se prueba la protección frente a las amenazas acordadas y se aprueba el diseño antes de afirmar esas garantías.
- **No debe:** considerar un bloqueo exclusivamente visual garantía de protección de IndexedDB ni seleccionar arbitrariamente políticas de P-005 o P-006. Un diseño que solo oculta la interfaz no satisface por sí mismo RNF-004.
- **Verificación:** modelo de amenazas revisado, pruebas de acceso directo al almacenamiento en un entorno sintético y revisión de seguridad del mecanismo propuesto. Registrar evidencia y limitaciones, sin afirmar invulnerabilidad.
- **Prioridad:** Must antes de implementar/aceptar RF-013. **Estado:** pendiente.

### AC-022: Respaldo mínimo antes de afectar datos existentes

- **Dado:** una modificación propuesta del esquema IndexedDB que afecta datos existentes, incluso si se necesita para autoguardado.
- **Cuando:** se solicita autorización para ejecutar el cambio.
- **Entonces:** ya existe un procedimiento mínimo de respaldo independiente del almacén a modificar y recuperación ensayada; en un destino vacío y aislado se recuperan valores, IDs y relaciones de la copia previa, y se documentan comprobaciones y recuperación ante fallo.
- **No debe:** ejecutarse el cambio antes de esta evidencia y autorización específica, sobrescribir la única copia previa, depender del backend o aplazarse hasta la exportación/restauración general de AC-007. El procedimiento acotado no decide combinación/reemplazo de P-010.
- **Verificación:** ensayo de copia/restauración de datos sintéticos del esquema actual, comparación del estado recuperado e interrupción de una migración simulada; revisión de la puerta antes de cada cambio afectado. No se accede ni migra información personal en esta tarea.
- **Prioridad:** Must previo al primer cambio de esquema que afecte datos existentes y a cada cambio posterior de ese tipo. **Estado:** pendiente.

### AC-023: Offline de protección y recuperación local

- **Dado:** el incremento de protección local entregado y aplicación preparada sin red; acceso local habilitado si ya existen cuentas.
- **Cuando:** se modifica una sesión, se reabre y se recupera o finaliza.
- **Entonces:** autoguardado, confirmación, recuperación y finalización cumplen AC-003 a AC-006 sin conexión.
- **No debe:** depender de cuentas aún no entregadas, backend o respaldo remoto para estas operaciones ni prometer recuperar cambios pendientes no confirmados.
- **Verificación:** E2E offline con cierre/reapertura, fallos locales y doble finalización.
- **Prioridad:** Must al entregar protección local. **Estado:** pendiente.

### AC-024: Offline de intercambio local y prompts

- **Dado:** cada capacidad local de respaldo, exportación/restauración, importación o prompts que se entregue y archivos/textos sintéticos disponibles.
- **Cuando:** se utiliza esa capacidad con la red deshabilitada.
- **Entonces:** la parte entregada cumple AC-022, AC-007, AC-010 o AC-011 según corresponda, sin conexión; una capacidad aún no entregada no bloquea otra anterior.
- **No debe:** requerir ChatGPT o un servicio remoto para validar/importar contenido local ni exigir la exportación general para aceptar el respaldo mínimo previo al esquema.
- **Verificación:** ensayos aislados offline por capacidad; E2E cuando exista interfaz y prueba operativa del respaldo mínimo si es un procedimiento.
- **Prioridad:** Must para la propiedad offline de cada capacidad entregada; el prompt mantiene Should en RF-010 y AC-011.
- **Estado:** pendiente, aceptación incremental.

### AC-025: Offline con cuentas entregadas

- **Dado:** el incremento de cuentas entregado, dispositivo autorizado previamente y garantías/política evaluadas en AC-021, P-005 y P-006.
- **Cuando:** se reabre sin conexión y se realiza un desbloqueo válido o inválido.
- **Entonces:** el válido permite usar las capacidades locales entregadas y el inválido no habilita acceso, con aislamiento conforme al modelo aprobado.
- **No debe:** exigir autorización remota por cada entrenamiento ni afirmar conocer revocaciones nuevas sin red. El criterio no aplica a una etapa previa sin cuentas.
- **Verificación:** E2E de apertura offline, perfiles diferentes y límites de autorización, además de pruebas de protección local de AC-021.
- **Prioridad:** Must al entregar cuentas y acceso offline. **Estado:** pendiente.

### AC-026: Offline de programas y métricas disponibles

- **Dado:** gestión de programas entregada y, solo si se entregaron, métricas avanzadas, con datos locales suficientes.
- **Cuando:** se planifica, registra una sesión relacionada o consulta seguimiento sin red.
- **Entonces:** RF-017 cumple AC-018 offline; RF-018 cumple AC-020 offline únicamente cuando esté disponible.
- **No debe:** exigir métricas aún no entregadas para aceptar programas ni consultar un servicio para calcular sobre datos locales ya disponibles.
- **Verificación:** E2E offline de programas y pruebas de cálculo offline de las métricas efectivamente entregadas.
- **Prioridad:** Must para la propiedad offline de la capacidad entregada; RF-018 conserva Should para su entrega.
- **Estado:** pendiente, aceptación incremental.

## Plan de verificación y bloqueos

La matriz anterior vincula cada criterio con sus requisitos e historias; cada criterio especifica su evidencia y declara estado pendiente. Los métodos se ejecutarán solo al autorizar el incremento correspondiente. No existe todavía infraestructura automatizada de pruebas en los archivos inspeccionados y no se instaló ninguna en esta tarea.

Los casos de pérdida se basan en [estado de sesión:15](../src/components/workout-session.tsx#L15), [guardado:30](../src/components/workout-session.tsx#L30), [asociación por posición:98](../src/components/workout-session.tsx#L98) y [esquema:8](../src/lib/gym-store.ts#L8); son referencias estáticas, no reproducciones ejecutadas. Las preguntas P-001 a P-012 siguen abiertas en ROADMAP.md. Si una restricción cambia un criterio, se marcará revisado y se incrementará la revisión, sin borrar silenciosamente alcance o garantías.
