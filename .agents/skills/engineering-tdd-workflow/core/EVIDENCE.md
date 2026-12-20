# Contrato de evidencias

El consumidor determina ubicación e identificadores mediante su
[contexto](PROJECT_CONTEXT.md). Autorizar ruta exacta antes de crear el registro;
no imponer directorios o convenciones. Identificadores usados en rutas deben
rechazar separadores, recorridos y datos sensibles. El coordinador es su único
escritor. Registrar antes de transicionar, bloquear o reabrir; añadir correcciones
enlazadas sin reemplazar historia. Persistir no concede permiso para versionar.

| Procedencia | Qué acredita |
| --- | --- |
| REAL | Control ejecutado en esta tarea con ejecutor, invocación, entradas y salida verificables; identificar al participante real si fue delegado |
| APORTADA | Resultado histórico o recibido; fuente, autor, fecha, aceptación y contraste conservados; no se renombra REAL por aceptarlo |
| ESTÁTICA | Inspección de contenido, contratos, cambios o artefactos con rutas/alcance y límites; no acredita comportamiento dinámico |
| PENDIENTE | Evidencia requerida insuficiente; indicar dato faltante y siguiente acción permitida |

Separar procedencia de resultado: PASS, FAIL, NO EJECUTADO o NO APLICA, con
motivo. Marcar además las simulaciones: una simulación puede haberse ejecutado
realmente sin demostrar conducta en el destino. Una revisión sin hallazgos no
significa tests PASS. Aceptación humana y suficiencia técnica son decisiones
distintas. Fallo de preparación es REAL/FAIL, pero no RED válido.

## Registro mínimo por ejecución

```text
Contrato: objetivo, tarea/ciclo, fuentes/revisión de requisitos y aceptación;
baseline disponible y estado inicial; alcance/exclusiones; autorización/fases;
rutas exactas y dueños; comandos, efectos, aislamiento y recursos; participantes
e identidades reales; ubicación de evidencia; definición y máximo de intentos,
consumidos/restantes por bloqueador; gate actual y condiciones de parada.

Manifiestos originales: propósito/evento/fecha, rutas ordenadas y SHA-256;
producción, pruebas/suite, fixtures/auxiliares/preparación, configuración,
scripts y dependencias pertinentes; entradas externas/ignoradas y entorno aparte.

Evento antes de transición: ID/fecha/ciclo/ejecutor; gate/criterio; referencias
a autorización, handoff y manifiestos; procedencia/fuente; entradas y entorno;
comando exacto y directorio o alcance inspeccionado; esperado/observado;
código/salida causal; resultado, validez RED y límites; decisión/bloqueadores;
estado, identidad y dueño de recursos; siguiente acción permitida.

Integridad por ciclo: manifiesto congelado en RED antes de GREEN; comparación
de rutas/bytes después de GREEN, refactor y cierre; altas/bajas y discrepancias.

Handoffs/hallazgos: asignación, liberación/aceptación de propiedad, entrega real;
ID, severidad, ruta/línea, disparador, resultado/impacto, snapshot y responsable;
resolución, RED/GREEN nuevo cuando corresponda, intentos y revisión del delta.

Aceptación: criterio -> control/inspección -> evento/procedencia -> entradas
vigentes -> resultado/brecha; revisiones reutilizadas/invalidadas; cambios finales
incluidos nuevos archivos; riesgos, permisos pendientes y próxima acción.
```

No sustituir manifiestos originales perdidos por capturas actuales. Un registro
evolutivo no puede integrar sus propias entradas congeladas: declarar exclusión
por propósito y revisar su delta aparte. Si una captura completa sí lo incluye,
añadir eventos cambia igualdad y debe reconocerse; no quitar entradas para
aparentar vigencia. Guardar resultados estructurales junto al resultado real del
control; un código satisfactorio de validación no acredita que el control pasó.

Retener resúmenes causales y metadatos suficientes sin secretos, datos personales,
volcados de almacenamiento, perfiles o entorno completo innecesario. Si una captura
requiere datos sensibles no autorizados, detener su persistencia y resolver alcance.
Los temporales pueden desaparecer; conservar evidencia durable requerida sin
afirmar retención que no exista. La [reanudación](RESUMPTION.md) identifica huecos
y bloquea solo gates dependientes.
