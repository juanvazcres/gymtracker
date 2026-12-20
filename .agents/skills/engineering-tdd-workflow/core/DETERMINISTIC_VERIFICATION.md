# Verificación determinista

La verificación determinista ayuda a comprobar estructura e igualdad reproducible
de entradas. Es auxiliar del [workflow](WORKFLOW.md), no una autoridad sobre
veracidad, suficiencia semántica, permisos, seguridad absoluta o aprobación de
[gates](QUALITY_GATES.md). Un adaptador elige herramientas y declara limitaciones;
el core no requiere una implementación o runtime concreto.

## Contratos conceptuales

- Captura: inventario completo para el propósito declarado, baseline disponible,
  rutas ordenadas y SHA-256 originales, presencia/ausencia, bytes y atributos
  relevantes. Incluir cambios existentes, archivos nuevos y bajas; separar entradas
  externas o excluidas necesarias y entorno. Una herramienta incapaz de representar
  la baseline disponible no debe fabricar una ni prometer evidencia equivalente.
- Comparación: validar ambos registros e identidad compatible; detectar altas,
  bajas, contenido y atributos relevantes. No inventar el estado anterior perdido.
  Un renombre puede describirse como baja/alta. Incompatibilidad de baseline no
  equivale a una comparación reutilizable.
- Alcance: contrastar diferencias contra rutas exactas autorizadas. Un cambio
  ajeno inicial conservado no es una edición nueva; modificarlo sí debe detectarse.
  No restaurar, sobrescribir o preparar cambios para ocultar la discrepancia.
- Control: conservar identidad, tarea/ciclo, procedencia, estado, invocación
  descriptiva, directorio, ejecutor, entradas, tiempos, resultado y recursos con
  dueño/identidad/estado. El descriptor es dato; validarlo no lo ejecuta, consulta
  procesos, reanuda acciones o termina recursos.

## Condiciones y límites

Capturar con escritores detenidos y verificar estabilidad durante la lectura.
No prometer atomicidad frente a un adversario concurrente. Rechazar o declarar
objetos y formas de repositorio no soportados; no seguir enlaces ni activar
helpers, red o ejecución implícita para completar inventario. No modificar
evidencia histórica, archivos o recursos al inspeccionarlos.

Un digest coherente demuestra consistencia de bytes bajo su contrato, no autoría:
alguien puede falsificar juntos datos y digest. Una captura completa para una
herramienta puede ser insuficiente para el control si omite dependencias externas,
ignoradas o configuración. Resolverlo antes de aceptar su vigencia.

Estado de ejecución y resultado de validación estructural son distintos. Un
control fallido con entradas iguales puede recibir código 0 de su validador y
seguir siendo FAIL. Igualdad no convierte APORTADA en REAL, un control en curso
en PASS, ni un recurso desconocido en liberado. Registrar interpretación humana
y evidencia causal junto con la salida estructural.

Conservar registros originales en el [contrato de evidencia](EVIDENCE.md).
Una modificación de entradas invalida solo controles/revisiones dependientes;
para copias temporales, demostrar igualdad de entradas y aislamiento de salidas.
No ejecutar una acción adicional para satisfacer limitaciones de una herramienta
si no está autorizada. Al reanudar, aplicar [RESUMPTION.md](RESUMPTION.md): una
identidad o huella requerida perdida bloquea la transición dependiente.
