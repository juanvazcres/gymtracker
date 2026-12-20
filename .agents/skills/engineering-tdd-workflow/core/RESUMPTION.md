# Reanudación entre sesiones

Reanudar conserva el [contrato de tarea](PROJECT_CONTEXT.md), autorización,
[evidencias originales](EVIDENCE.md) y presupuesto acumulado. No reiniciar el
trabajo, repetir controles vigentes o cambiar un resultado histórico por el
hecho de abrir otra sesión.

1. Recuperar objetivo, alcance, permisos, último evento/checkpoint, baseline y
   manifiestos originales. Contrastar estado actual y cambios existentes. Si una
   evidencia histórica requerida falta, registrar el hueco y bloquear el gate
   dependiente; una captura actual no demuestra el estado pasado.
2. Detener escritores sobre las entradas que se contrastan. Identificar
   participantes y recursos reales, dueños y estado. Verificar identidad mediante
   atributos pertinentes como inicio comprobado y token, ubicación, instancia o
   configuración; un PID, nombre o puerto aislado no prueba propiedad. Conservar
   estado desconocido si no se puede conciliar; no terminar procesos por coincidencia.
3. Obtener captura actual compatible con la anterior auténtica mediante
   [verificación determinista](DETERMINISTIC_VERIFICATION.md) cuando esté disponible.
   Si la herramienta no soporta la baseline, registrar la limitación sin fabricar
   una. Clasificar diferencias y comprobar entradas externas/entorno por separado.
4. Contrastar controles/revisiones, salidas causales, procedencia, recursos y
   supuestos. Reutilizar los vigentes e invalidar solo los afectados. Estado en
   curso o interrumpido no acredita éxito ni libera propiedad automáticamente.
   Una comprobación estructural satisfactoria no convierte un control fallido en
   PASS. No repetir pruebas por cambios documentales ajenos a sus entradas.
5. Conciliar liberación/aceptación de rutas y recursos, mantener intentos
   consumidos/restantes de cada bloqueador y registrar autorización, readiness,
   controles conservados/invalidados, brechas y siguiente paso permitido. No
   reiniciar presupuesto por cambio de fase, agente o sesión.
6. Avanzar solo con [gate](QUALITY_GATES.md) satisfecho y registrado. La aprobación
   vigente se respeta sin solicitarla de nuevo; una ampliación de alcance,
   decisión de producto, permiso adicional, evidencia obligatoria ausente o
   presupuesto agotado requiere detener la transición afectada.

La identidad de una ejecución nueva nunca reemplaza la de un participante
histórico. Si se asigna otro responsable, registrar el relevo mediante
[handoff](HANDOFF.md). El cierre técnico no autoriza por sí solo versionado,
distribución o despliegue, ni inicia otra tarea.
