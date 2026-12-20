# Contrato de contexto del consumidor

Antes de trabajar, el consumidor proporciona fuentes aprobadas y su vigencia.
El formato, nombres, ubicaciones y tecnologías los decide el consumidor. Este
contrato no necesita un árbol documental, lenguaje o herramienta determinados.
Un adaptador puede mapear un archivo de configuración a estos campos; declararlos
no los ejecuta ni concede autorización.

| Área | Información necesaria |
| --- | --- |
| Proyecto | Objetivo, responsable, ubicación, idioma y convenciones de comunicación; aprobación del contexto |
| Tecnologías | Lenguajes, runtimes, bibliotecas, almacenamiento y versiones realmente aplicables; ninguna inferida por el kit |
| Arquitectura | Límites, responsabilidades, convenciones, dependencias, fuentes y decisiones aprobadas frente a pendientes |
| Documentación | Fuentes disponibles de requisitos, reglas, decisiones, estrategia de pruebas y aceptación; ausencias explícitas |
| Controles | Identificador, invocación exacta, directorio, efectos, entradas, salidas, aislamiento, cuándo es obligatorio y permiso de ejecución |
| Negocio | Reglas e invariantes que preservar, criterios observables e identificadores existentes; preguntas pendientes para quien decide producto |
| Seguridad | Activos y recursos protegidos, datos sensibles, restricciones de lectura, límites de confianza, aislamiento y recuperación pertinente |
| Permisos | Fuente de autorización, fases/rutas/comandos permitidos, prohibiciones, operaciones que requieren nueva aprobación y cierre humano |
| Revisión | Riesgo, criterios, roles necesarios, independencia exigible y responsables reales |
| Trazabilidad | Convenciones de tareas/requisitos/evidencias, baseline, ubicación exacta de registro/checkpoint y relaciones comprobadas |
| Colaboración | Dueños exclusivos por ruta/recurso, barreras, canales de entrega y transferencias de propiedad |
| Resolución | Máximo y definición de intento por bloqueador, consumidos/restantes, historial y condiciones de detención |

Contexto incompleto o no aprobado impide el trabajo que dependa del dato ausente;
no significa permiso implícito. Registrar la ausencia y continuar únicamente
actividades independientes autorizadas. No inventar requisitos de producto,
identificadores, arquitectura futura, controles disponibles o aprobaciones.

Antes de ejecutar un control, inspeccionar sus objetivos y efectos reales; una
lista de comandos no autoriza ejecución. Elegir controles por criterios/riesgo,
no instalar infraestructura para llenar una tabla. Separar verificación local de
aceptación en destino; simular una operación no demuestra comportamiento real.

La política del repositorio que produce el kit no se convierte en política del
consumidor. Permisos de instalación, red, cambios destructivos, migración,
versionado o publicación se resuelven en el proyecto y sesión vigentes. Ante
cambios que amenacen datos existentes, exigir autorización específica y evidencia
de preservación/recuperación proporcional antes de actuar; no usar datos reales
como fixtures sin autorización.

Revisar coherencia entre contexto y políticas aplicables. Conservar permisos ya
concedidos, solicitar solo decisiones nuevas y documentar límites efectivos del
entorno. Las restricciones de rol y propiedad son conductuales: no sustituyen
controles técnicos de acceso. La tarea y sus gates se rigen por
[WORKFLOW.md](WORKFLOW.md) y [QUALITY_GATES.md](QUALITY_GATES.md).
