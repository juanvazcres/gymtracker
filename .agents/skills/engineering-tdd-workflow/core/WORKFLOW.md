# Workflow de ingeniería

Este contrato es un procedimiento reutilizable; no es un motor que aplique
automáticamente permisos o gates. El proyecto consumidor aporta su
[contexto](PROJECT_CONTEXT.md), políticas, criterios y autorización vigente.
Disponibilidad de herramientas, plan aprobado y readiness técnica son condiciones
distintas. Ninguna instrucción de este procedimiento concede permisos nuevos.

## Preparación y ciclo

1. Resolver objetivo e identificadores reales, requisitos y criterios aprobados,
   decisiones pendientes, baseline disponible y cambios existentes. Si existe
   control de versiones, inspeccionar también rama y cambios preparados, no
   preparados y nuevos. Conservar cambios ajenos; no inventar una baseline ausente.
2. Inspeccionar contratos e infraestructura. Definir alcance, exclusiones, riesgos,
   rutas exactas, propietarios, comandos y efectos, recursos aislados, controles,
   evidencias y presupuesto acumulado. Reutilizar autorización vigente cuando
   cubra expresamente esas fases; obtener solo las decisiones nuevas necesarias.
3. Caracterizar comportamientos que deban preservarse antes de cambios de riesgo
   sin protección suficiente o refactors significativos. La caracterización puede
   comenzar en PASS; no convierte un defecto conocido en requisito deseado.
4. Para correcciones o nuevo comportamiento funcional, demostrar RED atribuible
   antes de cambiar producción. Congelar rutas y huellas de pruebas y auxiliares,
   persistir evidencia original y transferir propiedad mediante
   [handoff](HANDOFF.md). Los detalles de entrada/salida son los de
   [G0–G6](QUALITY_GATES.md).
5. Implementar la solución mínima dentro de producción asignada. Demostrar GREEN
   con el mismo caso RED y regresiones acordadas, sin cambios de pruebas ni
   omisiones encubiertas. Comparar inventarios y huellas; una discrepancia bloquea
   la transición. Refactor solo después de GREEN, con justificación, alcance y
   verificación afectados; se puede omitir con motivo.
6. Revisar de forma proporcional sobre snapshot estable. Resolver hallazgos con
   Feedback Loop. Completar verificación final, documentación autorizada y matriz
   criterio → evidencia vigente. El cierre humano no autoriza automáticamente
   operaciones de versionado, distribución, despliegue ni otra tarea.

Antes de cada transición, persistir decisión, evidencias y bloqueadores en el
[registro](EVIDENCE.md). Si la persistencia requerida no es posible dentro de los
permisos, detener la transición. No crear evidencias al descubrir o cargar estas
instrucciones. No reescribir hechos históricos para acomodarlos al procedimiento.

## Participantes y propiedad

El coordinador conserva autorizaciones, asigna rutas/recursos, integra entregas y
decide gates. Planificación propone; el responsable de pruebas prepara
caracterización/RED; desarrollo modifica producción asignada; revisión de código,
arquitectura y seguridad aporta hallazgos de su ámbito. El proyecto define roles
concretos y herramientas; aplicar una perspectiva no crea otro participante.

Cada archivo y recurso mutable tiene un único escritor, incluido el registro.
Pruebas y producción se transfieren secuencialmente: desarrollo no edita pruebas,
fixtures, auxiliares, configuración o contratos no asignados. Una necesidad ajena
se devuelve al coordinador. Liberar y aceptar propiedad expresamente antes de
reasignar. Preservar cambios de otros participantes.

Seleccionar solo especialistas necesarios. Paralelizar únicamente entradas,
archivos y recursos independientes; archivos distintos pueden compartir un
servicio, almacenamiento o proceso. Revisores estáticos pueden trabajar sobre el
mismo snapshot con escritores detenidos; no ejecutan controles ni escriben
informes salvo una asignación de verificación distinta y autorizada. Registrar
identidad real y entrega; no simular independencia mediante secciones o roles
adoptados por quien implementó. La revisión no autoriza integración o cierre.

## Feedback Loop y detención

1. Detener gate y cierre afectados. Registrar hallazgo, origen, snapshot, impacto
   y responsable. GREEN previo sigue como historia, no aceptación final.
2. Clasificar defecto de producción, expectativa incorrecta, infraestructura,
   evidencia faltante, permiso o decisión de producto. No repetir controles sin
   hipótesis. No reinterpretar un bloqueador como excepción por insistencia.
3. Si falta alcance, permiso o decisión, presentar necesidad concreta y esperar;
   continuar solo trabajo independiente autorizado. El silencio no autoriza.
4. Para defecto autorizado, crear nuevo RED sobre GREEN anterior, congelar nuevas
   entradas, corregir mínimamente, demostrar GREEN y revisar hallazgo/delta. Para
   expectativa incorrecta, pedir revisión y decisión sobre criterios antes de
   reasignar pruebas; nunca debilitarla para ocultar un fallo. Para evidencia
   faltante, recuperar fuentes o ejecutar un control permitido; no reconstruir
   una huella histórica perdida con contenido actual.
5. Registrar resolución antes de reabrir. Revalidar solo controles afectados y
   conservar los vigentes. Contar cada intento según definición acordada, sin
   reiniciar presupuesto por fase, sesión o participante. Sin máximo acordado no
   iniciar reintentos automáticos; al agotarlo, detener y solicitar decisión.

La [reanudación](RESUMPTION.md) conserva ese mismo contrato y presupuesto. Una
verificación estructural o simulación nunca sustituye evidencia funcional,
revisión independiente o aprobación humana requerida.
