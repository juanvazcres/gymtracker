# Auditoría técnica de GymTracker

**Fecha del reporte:** 2026-12-09. **Estado:** evidencia estática histórica, no reproducción dinámica.

**Procedencia:** reporte consolidado original de Codex/ECC compartido el 9 de diciembre de 2026. Se preservan los identificadores AUD-01 a AUD-23 y el baseline de la auditoría. Se corrigió únicamente el formato de la fila AUD-10, que tenía separadores Markdown sin escapar y no incluía las dos últimas columnas. No se añadieron relaciones no consignadas.

Las tres auditorías nativas finalizaron. El hallazgo prioritario es la edición histórica por posición: una sesión que contiene solo B puede mostrar sus series bajo A y, al editarla, persistir datos incorrectos o ejercicios sin identidad. La conclusión procede de inspección estática; no se reprodujo dinámicamente.

Recomiendo caracterizar y corregir ese flujo, reforzar las operaciones de persistencia y preparar el respaldo recuperable de AC-022 antes de modificar el esquema. No se implementó ninguna corrección.

## A. Reporte de orquestación

| Agente solicitado | Perfil realmente instanciado | Identificador nativo de tarea | Estado final |
|---|---|---|---|
| Arquitectura | gymtracker_architect | /root/architecture_audit | completed |
| Código | gymtracker_code_reviewer | /root/code_audit | completed |
| Seguridad | gymtracker_security_reviewer | /root/security_audit | completed |

Se iniciaron las tres tareas antes de esperar resultados. Una consulta de list_agents mostró simultáneamente los tres especialistas en running; la consulta final confirmó los tres en completed. También se recibieron sus mensajes de inicio y sus informes completos. Esto acredita solapamiento de las tareas, sin atribuir una mejora de velocidad medida.

Cada especialista leyó AGENTS.md, consultó los cinco documentos revisión 2 y revisó el código existente dentro de su especialidad. El núcleo funcional recibió revisión detallada; los componentes de plantilla UI se inspeccionaron según su relación con los flujos y mediante búsquedas, sin afirmar una revisión exhaustiva de cada componente no utilizado.

| Responsable | Skills efectivamente utilizadas |
|---|---|
| Orquestador | ecc:team-agent-orchestration, ecc:parallel-execution-optimizer |
| Arquitectura | ecc:change-impact, ecc:architecture-decision-records |
| Código | ecc:react-patterns, ecc:typescript-patterns |
| Seguridad | ecc:security-review |

Las skills se aplicaron únicamente en sus partes compatibles con lectura local. El tablero y los informes permanecieron en la conversación; no se crearon archivos, ramas, worktrees ni ADR.

La referencia inicial y final fue:

- Rama: chore/agentic-development.
- HEAD: a948fd797fcce76d37533744898c4d90b5720e70.
- Sin diferencias en archivos versionados ni en el índice.
- Nueve archivos preexistentes sin seguimiento: AGENTS.md, los tres perfiles de .codex/agents/ y los cinco documentos de docs/.

Los cinco documentos declaran revisión 2, estado borrador. Registran DP-001 a DP-011 como decisiones expresamente aprobadas. La autorización previa para escribirlos no aprueba todos sus requisitos o mecanismos ni autoriza implementación. P-001 a P-012 siguen abiertas. Express, MongoDB, snapshots, formato JSON y cola persistente continúan siendo propuestas.

No hubo fallos que impidieran completar las auditorías. La búsqueda inicial de perfiles en una ruta global inexistente se corrigió leyendo .codex/agents/; algunas consultas intermedias de estado se abortaron antes del despacho y la consulta final funcionó.

## B. Resultados individuales

gymtracker_architect

La arquitectura actual conserva una separación básica útil entre componentes, tipos y almacenamiento:

main → registro PWA → App
                        ├─ editor de rutinas → App → gym-store
                        ├─ sesión → ExerciseLogger → estado React
                        │                            Guardar → gym-store
                        ├─ historial → gym-store
                        └─ progreso → cálculos sobre registros

gym-store → idb → IndexedDB gym-db v1
                 ├─ workout-days: array completo bajo "days"
                 └─ workout-logs: registros por ID

App coordina carga, navegación y reconciliación histórica; los componentes también realizan operaciones de persistencia. Esta distribución dificulta añadir garantías comunes de errores, recuperación y concurrencia. El estado local de React resulta proporcionado al tamaño actual; la auditoría no justifica introducir una biblioteca de estado global.

Sus diez hallazgos abarcan asociación histórica, contexto dependiente de la rutina actual, borradores volátiles, doble finalización, errores asíncronos, sobrescrituras concurrentes, progreso por nombre, respaldo previo, coordinación de conexiones/PWA y falta de caracterización.

Propuso estas alternativas, sin seleccionar ninguna:

| Área | Alternativas y trade-offs |
|---|---|
| Coordinación local | Hook/controlador pequeño: menos movimiento inicial. Servicio de sesión: facilita probar operaciones y reintentos. |
| Borradores | Store en la misma base: permite transacción conjunta con historial y exige evaluar AC-022. Base separada: evita ese acoplamiento, pero necesita recuperación entre operaciones sin atomicidad entre bases. |
| Finalización | Transacción común o protocolo reintentable; ambos necesitan identidad estable y conservar la única copia confirmada. |
| Contexto histórico | Snapshot: duplicación controlada y lectura sencilla. Revisiones inmutables: más gestión de referencias y retención. Los datos heredados desconocidos seguirían siendo desconocidos. |
| Rutinas | Mantener agregado con revisión/transacciones o almacenar por ID. La segunda opción reduce sobrescrituras amplias, pero añade migración. |
| Evolución remota | Consolidar primero operaciones locales con significado y evaluar después un adaptador remoto. El backend no resuelve por sí mismo la pérdida del borrador local. |

DP-009 exige intento de persistencia por cambio y confirmación de la versión correspondiente. No puede asumirse que un debounce que solo guarda al finalizar un intervalo cumpla esa decisión.

gymtracker_code_reviewer

Entregó nueve hallazgos principales: uno alto y ocho medios, todos preexistentes:

1. Asociación histórica por posición.
2. Sustitución indirecta del contexto histórico con la rutina actual.
3. Duplicación por doble Guardar.
4. Errores asíncronos sin tratamiento recuperable.
5. Sobrescrituras entre clientes con versiones antiguas.
6. Selector y asociación del progreso por nombres predeterminados.
7. Edición incorrecta de ejercicios temporizados.
8. Series objetivo cero aceptadas desde el formulario.
9. RIR ausente presentado como cero.

Separó de esos defectos la ausencia de autoguardado, las carencias de pruebas/lint, los límites de tipos debilitados y las brechas de accesibilidad.

La traza del caso A/B es:

1. La rutina contiene [A,B]; al guardar solo B, el filtro conserva [B].
2. Al editar, se carga [B], pero se renderiza la rutina [A,B].
3. A recibe exercises[0].sets, que corresponde a B; B aparece vacío.
4. Guardar intacto conserva el ID de B.
5. Modificar las series bajo A modifica el registro B.
6. Añadir una serie bajo B actualiza una posición inexistente y puede crear {sets: …} sin exerciseId ni exerciseName.

La guarda ?.sets || [] evita una lectura fallida, pero no verifica identidad. El filtro de guardado solo comprueba que existan series y el almacenamiento no valida el objeto resultante.

Sobre los cálculos, encontró conversión de libras a kg tanto para máximo como para volumen, sin un error aritmético evidente por inspección. Quedan por caracterizar los ceros, las ausencias, los homónimos y el cambio de unidad. No clasificó como defecto el contador de siete días móviles porque no existe una definición aprobada de “Esta semana”.

gymtracker_security_reviewer

Identificó siete hallazgos actuales y cinco grupos de riesgos o puertas futuras. Los actuales se concentran en integridad histórica, pérdida del borrador, errores de persistencia, concurrencia, validación, lockfiles y prevención de exposición de configuración.

Los activos son rutinas, identidades, resultados y disponibilidad local. El límite de confianza actual es el origen del navegador. Las condiciones relevantes incluyen errores de uso, fallos de almacenamiento, acceso al perfil del navegador y eventual código comprometido del mismo origen.

Controles observados:

- Los nombres, calentamientos y duraciones se renderizan como texto React.
- Guardar sesión espera put antes de llamar a onSaved.
- Borrar rutinas o registros requiere confirmación.
- No se encontró una integración activa de analytics en las fuentes inspeccionadas.

No identificó una ruta actual de XSS desde las entradas de entrenamiento. El dangerouslySetInnerHTML de chart.tsx genera CSS desde configuración y no tiene consumidores externos al módulo en las fuentes revisadas.

La ausencia de cuentas o cifrado no se calificó como vulnerabilidad de autenticación del producto local actual. Tampoco se confirmó exposición de secretos. La inspección de nombres y patrones fue limitada y no cubrió todo el historial Git.

El estado actualizado de vulnerabilidades conocidas de dependencias permanece desconocido: no se consultaron advisories ni se ejecutaron escáneres.

## C. Reporte consolidado

Abreviaturas: A = arquitectura, C = código, S = seguridad. Los identificadores AUD-* identifican hallazgos de esta auditoría; no añaden requisitos funcionales.

La evidencia de código es estática. Las verificaciones de la última columna son trabajo futuro y no se ejecutaron. La severidad de los riesgos futuros se aplica antes de entregar la capacidad indicada.

| ID | Agentes | Clasificación | Severidad | Archivo y línea | Evidencia | Impacto | Recomendación | RF / RNF | HU / AC | Verificación necesaria |
|---|---|---|---|---|---|---|---|---|---|---|
| AUD-01 | A, C, S | Defecto | Alta | session:17, session:103 | Estado histórico filtrado; presentación y actualización por índice de planificación. | Resultados bajo otro ejercicio y posibles registros sin identidad. | Enlazar por identidad; conservar registros sin correspondencia; validar antes de persistir. | RF-001, RF-005; RNF-003 | HU-002, HU-007; AC-002, AC-008 | A/B: apertura, guardado intacto, edición y adición bajo ambas tarjetas; recarga. |
| AUD-02 | A, C; S relacionado | Defecto | Media | App:54, session:34 | Editar usa la rutina actual y guarda sus metadatos. | Una corrección de series puede sustituir el nombre histórico; cambios de planificación alteran la edición. | Separar contexto histórico de planificación actual y representar contexto desconocido. | RF-005; RNF-003 | HU-007; AC-008 | Renombrar, reordenar, añadir/eliminar ejercicios y corregir solo un resultado. |
| AUD-03 | A, C | Defecto | Media | App:60, logger:94, editor:33 | La reconstrucción omite isTimeBased; crear un ejercicio no permite activar esa modalidad. | Una duración histórica puede dejar de ser editable; escribir “40s” no configura por sí solo el modo temporal. | Representar modalidad conocida y diseñar su edición explícita. | RF-001, RF-005; RNF-003 | HU-002, HU-007; AC-002, AC-008 | Ejercicio temporal con rutina eliminada y creación de uno nuevo. |
| AUD-04 | A, C, S | Riesgo de datos | Alta | session:16, App:40 | El borrador solo reside en React hasta Guardar. | Salir, cerrar o recargar descarta cambios no persistidos. | Diseñar persistencia local por cambio, confirmación por versión y recuperación. | RF-002, RF-003; RNF-002, RNF-003, RNF-005 | HU-003, HU-004; AC-003, AC-004, AC-005, AC-023 | Cierre/reapertura y recuperación de la última versión confirmada; fallos locales. |
| AUD-05 | A, C | Defecto | Media | session:32, session:60 | Cada invocación nueva genera ID; Guardar sigue disponible durante la escritura. | Dos activaciones antes del cierre pueden producir dos sesiones. | Identidad estable y finalización idempotente; coordinar operaciones en curso. | RF-004; RNF-005 | HU-005; AC-006, AC-023 | Doble activación con latencia, interrupción y reintento. |
| AUD-06 | A, C, S | Defecto | Media | App:102, session:40, history:44 | Estado de rutinas adelantado al guardado; rechazos sin tratamiento explícito en carga/escritura/borrado. | Vista distinta de lo persistido y ausencia de explicación o reintento recuperable. | Estados de carga, pendiente, confirmado y error; contrato asíncrono coherente. | RF-001; objetivo RF-002; RNF-002, RNF-005 | HU-002, HU-003; AC-002, AC-003, AC-004 | Denegación, cuota, aborto y fallo de refresco después de escritura confirmada. |
| AUD-07 | A, C, S | Riesgo de datos | Media | store:31, store:40, store:57 | Reemplazo del array completo; lectura/borrado separados; logs sin revisión esperada. | Una pestaña con datos antiguos puede sobrescribir cambios confirmados de otra. | Operaciones semánticas transaccionales y/o control de revisión; tratamiento explícito de conflictos. | RF-001, RF-005; RNF-003, RNF-005 | HU-002, HU-007; AC-002, AC-008 | Dos conexiones con ediciones y eliminaciones intercaladas, también sobre una sesión. |
| AUD-08 | A, C | Defecto | Media | progress:24, progress:50 | Selector basado en predeterminados; asociación por nombre y primer find. | Personalizados ausentes, renombrados fragmentados y homónimos mezclados u omitidos. | Catálogo desde datos pertinentes e identidad según P-004. | RF-001, RF-011 | HU-002, HU-008; AC-002, AC-009 | Personalizado, renombrado, homónimos con distintos IDs y dos homónimos por sesión. |
| AUD-09 | C, S | Defecto | Media | editor:128, editor:146, session:77 | Vacío se convierte a cero; botón no aplica validación de formulario. | Ejercicio con cero series sin opción de añadir; posible 0/0 en progreso. | Validar antes de guardar y separar texto provisional de valor de dominio. | RF-001; RNF-003, RNF-006 | HU-002; AC-002 | Vacío, cero, negativo y corrección posterior; acordar demás rangos. |
| AUD-10 | C | Defecto | Media | history:125 | La expresión `set.rir \|\| 0` representa ausencia como cero (reconstrucción del formato del reporte). | Se presenta un resultado que no fue registrado. | Diferenciar desconocido de cero explícito. | RF-001, RF-005; RNF-003 | No consignados en la fila original | No consignada en la fila original; véase el escenario de ausencias frente a cero en la sección D. |
| AUD-11 | A, C, S | Deuda técnica | Media | editor:26, store:9, store:28 | any, base sin esquema tipado y objetos recuperados/escritos sin validación runtime. | Los tipos permiten pasar por alto formas incompletas; futuras entradas externas amplían el riesgo. | Tipar operaciones y validar forma, referencias, números finitos y reglas acordadas en fronteras. | RNF-003, RNF-007; futuras RF-008, RF-009 | HU-001, HU-009; AC-001, AC-010 | Objetos incompletos/incompatibles, números inválidos y referencias rotas. |
| AUD-12 | A, C | Deuda técnica | Media | package:7 | Sin script de tests ni runner localizado; lint invoca ESLint sin dependencia/configuración localizada. | Falta referencia automatizada para conservar el comportamiento. | Aprobar infraestructura mínima y caracterización según riesgo. | RNF-007 | HU-001, HU-002; AC-001, AC-002, AC-019 | Instalación y ejecución posteriores autorizadas; no se observó aquí un fallo de lint. |
| AUD-13 | C | Defecto | Media | history:74, card:18, App:158 | Expansiones sobre div sin teclado; etiquetas sin asociación y texto de tabs oculto en móvil sin alternativa. | Acciones esenciales menos accesibles, incluidas las del historial. | Semántica de controles, teclado y nombres accesibles. | RF-001; RNF-006 | HU-002; AC-002 | Navegación por teclado, lector de pantalla y tamaños móviles. |
| AUD-14 | S | Deuda técnica | Media | pnpm:95, pnpm:122, npm:58 | pnpm conserva Next/analytics y omite herramientas actuales que sí refleja npm. | Inventario y reproducibilidad inconsistentes. | Acordar gestor y lock autoritativo; reconciliar en cambio autorizado. | RNF-007 | HU-001; AC-001 | Instalación congelada y grafo real. No demuestra telemetría activa. |
| AUD-15 | S | Riesgo de seguridad | Baja | gitignore:11 | Solo cubre .env*.local; .env y .env.production no quedan ignorados. | Posible incorporación accidental de secretos futuros; no hay exposición confirmada. | Definir exclusiones y ejemplos sin secretos antes de añadir configuración sensible. | RNF-007 | HU-001; AC-001 | Revisar reglas y contenido propuesto; los secretos incluidos en frontend serían públicos. |

Los siguientes hallazgos describen puertas de evolución y riesgos condicionados. No son vulnerabilidades de funcionalidades ya implementadas.

| ID | Agentes | Clasificación | Severidad | Archivo y línea | Evidencia | Impacto | Recomendación | RF / RNF | HU / AC | Verificación necesaria |
|---|---|---|---|---|---|---|---|---|---|---|
| AUD-16 | A, C, S | Riesgo de datos | Alta antes del esquema | store:9, roadmap:16 | Solo inicialización v1; no hay respaldo/recuperación implementados en los flujos revisados. | Un cambio futuro carecería de recuperación demostrada. | Cumplir AC-022 antes de cada cambio que afecte datos existentes. | RF-006; RNF-003 | HU-006, HU-013; AC-022, AC-024; después AC-007, AC-014 | Copia independiente, restauración vacía aislada, igualdad de valores/IDs/relaciones y fallo simulado. |
| AUD-17 | A, C, S | Riesgo de datos | Media | vite:12, main:7 | autoUpdate, registro inmediato y borrador solo en memoria. | Posible interacción de actualización con sesión y compatibilidad; comportamiento real desconocido. | Diseñar y verificar actualización conservando datos confirmados y apertura offline. | RF-001; RNF-001, RNF-003, RNF-008 | HU-002, HU-018; AC-002, AC-019; AC-023 al entregar protección | SW generado, actualización durante sesión, apertura en frío, instalación y base /gymtracker/. |
| AUD-18 | A | Riesgo de diseño futuro | Media | store:8 | Aperturas por operación sin manejo explícito de blocked/blocking. | Futuras versiones pueden encontrar conexiones antiguas que dificulten el upgrade. | Definir ciclo de conexiones y coordinación entre versiones/pestañas. | RNF-003, RNF-008 | HU-002; AC-002, AC-022 | Cliente antiguo abierto, upgrade bloqueado y recuperación. No se observó un bloqueo real. |
| AUD-19 | A, S | Riesgo de diseño futuro | Alta para cuentas | types:39, store:4, package:6 | Base única sin propietario; publicación prevista por ruta en un origen de GitHub Pages. | Incorporación heredada errónea o aislamiento insuficiente si se añaden cuentas superficialmente. | Modelo de amenazas, propiedad explícita, pendientes por dueño y decisión P-005/P-006. El scope PWA no aísla IndexedDB por ruta. | RF-012, RF-013; RNF-004 | HU-011, HU-012, HU-013; AC-012, AC-013, AC-014, AC-021, AC-025 | Desbloqueo, acceso directo al almacenamiento, cambio de cuenta y asignación heredada sintética. |
| AUD-20 | A, C, S | Riesgo de diseño futuro | Alta para importación | store:34, backlog:142 | Importador inexistente; las funciones actuales no validan contenido externo. | Paquetes inválidos podrían introducir datos parciales, incompatibles o duplicados. | Contrato aprobado, límites, versiones, referencias, previsualización, atomicidad e idempotencia por operación. | RF-007, RF-008, RF-009, RF-010; RNF-003, RNF-005 | HU-009, HU-010; AC-010, AC-011, AC-024 | Paquetes inválidos, cancelación, respuesta perdida, reintento y nueva copia deliberada. |
| AUD-21 | A, S | Riesgo de diseño futuro | Alta para servicio remoto | types:39, store:57 | Sin propiedad, revisiones, protocolo remoto ni resolución de conflictos. | Pérdida silenciosa, pendientes atribuidos a otro usuario o respaldo anunciado sin recuperación real. | Autorización por objeto, propiedad de operaciones, idempotencia, conflictos conservados y estados local/remoto separados. | RF-014, RF-015; RNF-003, RNF-004, RNF-005 | HU-014, HU-015; AC-015, AC-016 | Restauración independiente, desconexión, orden invertido y edición/eliminación concurrentes. |
| AUD-22 | A, S | Riesgo de diseño futuro | Alta para compartición | backlog:205 | Función pendiente; campos/canal en P-008. | Entregar información no seleccionada o prometer retirar una copia ya recibida. | Selección permitida de campos, previsualización y copia independiente; comunicar límites de revocación. | RF-016; RNF-004 | HU-016; AC-017 | Inspección del paquete entre usuarios sintéticos y comprobación de exclusiones. |
| AUD-23 | A | Riesgo de diseño futuro | Media | roadmap:31, requirements:43 | Dominio y métricas pendientes de P-009. | Cerrar prematuramente contratos o condicionar programas a fórmulas no acordadas. | Revisar vocabulario pronto y aceptar programas y métricas por separado. | RF-017, RF-018; RNF-001 | HU-017, HU-019, HU-018; AC-018, AC-020, AC-026 | Aceptación del dominio y pruebas de fórmulas solo después de acordarlas. |

Acuerdos, diferencias y límites de las conclusiones

Los especialistas coinciden en el mecanismo del caso A/B y en la necesidad de proteger identidad, persistencia y recuperación. No hubo desacuerdos sobre esa traza.

Sí hubo diferencias de severidad:

- Arquitectura calificó como alta la duplicación y el conjunto de problemas de contexto histórico; código los calificó como medios.
- Arquitectura calificó alta la pérdida del borrador; seguridad la calificó media.

En la consolidación, la asociación capaz de generar registros incompletos queda alta. La duplicación y sustitución de metadatos quedan medias, separadas del defecto de identidad. La pérdida del borrador queda alta por su relación directa con N-001 y DP-009. Son valoraciones técnicas propuestas, no prioridades aprobadas por el PO.

No se confirmó una carrera en ejecución, una recarga destructiva causada por el SW, una fuga de caché, una exposición de secretos ni una vulnerabilidad concreta de dependencia. Tampoco se afirma que las transacciones individuales de IndexedDB carezcan de atomicidad: el riesgo está en operaciones compuestas y versiones obsoletas.

## D. Recomendaciones de planificación

La siguiente prioridad es preliminar y necesita aprobación antes de implementar:

| Prioridad propuesta | Trabajo | Dependencias y salida |
|---|---|---|
| P0 | Aprobar caracterización mínima y corregir AUD-01 | AC-001, AC-002, AC-008. El defecto posicional puede aislarse sin resolver toda P-003/P-004. |
| P0, puerta condicionada | Preparar respaldo y recuperación AC-022 | Obligatorio antes de modificar esquema con datos existentes; copia independiente y recuperación ensayada. |
| P1 | Errores de persistencia, doble Guardar y concurrencia | AUD-05, AUD-06, AUD-07; escenarios de fallo y reintento. |
| P1 | Contexto histórico, modalidad temporal, validación y ausencias | AUD-02, AUD-03, AUD-09, AUD-10; P-003/P-004 para la política más amplia. |
| P1 | Protección local de sesiones | P-001/P-002, diseño aprobado y AC-022 si cambia esquema; AC-003 a AC-006 y AC-023. |
| P2 | Progreso por identidad y recuperación general | P-004; P-010 para coincidencias de restauración; AC-007 a AC-009. |
| P2 | Accesibilidad, reproducibilidad y PWA | AUD-12 a AUD-14, AUD-17/AUD-18; infraestructura y entornos autorizados. |
| P3 | Importación y prompts | P-010/P-012 y contrato aprobado. RF-010 conserva Should, con entrega o aplazamiento justificado. |
| Posterior | Cuentas, respaldo remoto, sincronización, compartición y programas | Sus decisiones y puertas específicas; sin seleccionar Express/MongoDB por anticipación. |

Las pruebas de caracterización necesarias son:

1. Historial: A/B parcial, guardado intacto, edición de cada tarjeta, cambios/eliminación de rutina y duración temporal; comparar IDs y todos los campos no editados.
2. Persistencia: apertura/lectura fallida, cuota, aborto, escritura lenta, doble activación y fallo del refresco posterior a un guardado confirmado.
3. Concurrencia: dos conexiones que editan rutinas distintas, una misma sesión y combinaciones de edición/eliminación.
4. Entradas y progreso: series vacías/cero/negativas; ausencia frente a cero en RIR; personalizados, renombrados, homónimos, kg/lbs y orden temporal.
5. PWA: flujos existentes tras recarga, apertura en frío offline, instalación, actualización y compatibilidad con /gymtracker/.
6. Accesibilidad: teclado, nombres accesibles, expansión del historial y móvil.
7. Recuperación previa: copia/restauración sintética de v1, igualdad de valores/IDs/relaciones, interrupción simulada y conservación intacta de la copia previa.

La caracterización debe registrar el comportamiento observado y separar los defectos conocidos del comportamiento que se desea conservar.

Las dependencias principales son:

Caracterización → correcciones locales → protección local
Respaldo AC-022 → cualquier cambio de esquema afectado
Identidad + reglas históricas → progreso e intercambio fiables
Contrato + límites + política de copias → importación
Modelo de amenazas + propiedad → cuentas y respaldo remoto
Identidad + propiedad + conflictos → sincronización
Campos/canal aprobados → compartición
Dominio de programas → programas → métricas acordadas

Podrían estudiarse en paralelo, después de autorizar el siguiente trabajo: escenarios sintéticos, procedimiento de respaldo, modelo de amenazas, contrato de importación, vocabulario de dominio y matriz PWA/accesibilidad. La compartición por archivo puede evaluarse antes que la sincronización remota si el PO la prioriza. Una futura implementación paralela debe evitar escritores simultáneos sobre App, WorkoutSession y gym-store.

Las decisiones pendientes bloquean actividades concretas:

| Preguntas del PO | Actividad condicionada |
|---|---|
| P-001 / P-002 | Pendientes simultáneos, descarte y condiciones de finalización |
| P-003 / P-004 | Alcance/versionado de correcciones e identidad de ejercicios |
| P-005 / P-006 | Autorización offline, recuperación, dispositivo compartido y pendientes al cerrar sesión |
| P-007 | Conflictos de sincronización |
| P-008 | Campos y canal de compartición |
| P-009 | Programas y, por separado, métricas |
| P-010 | Restauración y coincidencias/nuevas copias deliberadas |
| P-011 | Servicio, presupuesto, navegadores y dispositivos |
| P-012 | Límites de importación, volúmenes y rendimiento |

Estas preguntas no impiden caracterizar el código existente. P-010 tampoco debe retrasar el respaldo mínimo recuperable en destino vacío exigido por AC-022.

| Verificación final | Resultado |
|---|---|
| Tres perfiles exactos instanciados y concurrentes | Verificado mediante herramientas nativas |
| Tres informes completos recibidos | Completado |
| Cinco documentos revisión 2 y AGENTS.md consultados | Completado |
| Evidencias principales contrastadas por el orquestador | Completado |
| Aplicación, build, type-checking, lint y pruebas | No ejecutados, conforme a la restricción |
| Red, escáneres y advisories externos | No utilizados |
| Datos personales, migraciones, instalaciones y hooks | Sin acceso ni acciones |
| Rama, HEAD, índice y estado Git finales | Iguales al inicio |
| Huellas registradas de archivos versionados y no ignorados | Sin cambios durante la comparación |
| Archivos creados o modificados | Ninguno |

La auditoría queda terminada. No se han aprobado tecnologías ni resuelto decisiones del Product Owner; el trabajo se detiene antes de cualquier implementación.
