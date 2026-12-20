# Handoff compacto

Usar referencias a eventos y manifiestos originales para evitar copiar contratos
y salidas. Compactar no elimina evidencia necesaria. El coordinador incorpora
asignación y entrega al [registro](EVIDENCE.md); el destinatario no amplía alcance
ni autoriza integración. Leer las restricciones reales del rol antes de asignarlo.

```text
Tarea/ciclo, coordinador, rol y participante/ID real (pendiente hasta despacho):
Objetivo/entrega y aceptación observable:
Evento de autorización/fases; gate técnicamente listo y evidencia:
Baseline/snapshot; manifiestos originales de entradas/pruebas, IDs y huellas:
Rutas/recursos exclusivos y dueño; ninguno para revisión estática:
Dueño anterior liberó / nuevo dueño aceptó; participantes y barreras:
Políticas, contexto, contratos y requisitos/criterios o ausencia explícita:
Controles exactos, directorio, efectos, aislamiento y escritor/ruta de evidencia:
RED caso/esperado/observado/código/fuente; prueba congelada y regresiones:
Recursos: tipo/dueño/localizador/identidad/estado y conciliación si reanuda:
Intentos usados/restantes por bloqueador; falta de evidencia, parada y próximo paso:
Respuesta: rutas cambiadas, igualdad de entradas, resultados reales o hallazgos
estáticos con ruta/línea/disparador/impacto, aceptación, límites y necesidades.
```

Añadir detalle cuando riesgo o ambigüedad lo exijan: dependencias de lectura,
fuentes y estado de aprobación de requisitos, baseline productiva en RED,
expectativas independientes, recursos compartidos y su identidad verificable,
permisos de cierre y justificación de verificaciones no aplicables. No inventar
identificadores o relaciones ausentes.

Instrucción previa al despacho: compartes el repositorio con otros participantes;
conserva sus cambios y detente ante propiedad superpuesta; no reviertas ediciones
ajenas. Delegar solo si está autorizado y existe un mecanismo real; adoptar un
rol o leer su perfil no instancia un participante independiente.

Transferencia pruebas → producción: detener al escritor de pruebas, aceptar RED
y congelar inventario/huellas antes de desarrollo. Para corregir una expectativa,
terminar propiedad previa, obtener revisión/decisión y asignar un ciclo nuevo.
Durante revisiones, suspender escritores sobre el snapshot. No dos escritores
sobre un archivo o recurso. Una ausencia que impida el gate bloquea el handoff;
una huella histórica faltante no se reconstruye ni la propiedad de un proceso
se demuestra por un identificador aislado. Aplicar [reanudación](RESUMPTION.md).
