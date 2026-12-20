# Quality Gates G0–G6

Condiciones de salida del [workflow](WORKFLOW.md). Registrar por separado
autorización y readiness técnica: tener permiso no prueba infraestructura,
evidencias originales, RED válido, propiedad libre o recursos conciliados.
Persistir [decisión y evidencia](EVIDENCE.md) antes de cada transición.

| Gate | Evidencia mínima y salida |
| --- | --- |
| G0 — tarea resuelta | Objetivo, identificadores reales y requisitos/criterios con fuente o ausencia explícita; baseline y cambios existentes comprobados; hechos, hipótesis y decisiones pendientes separados |
| G1 — plan autorizado | Alcance/exclusiones, criterios, riesgos, rutas/recursos y propietarios, controles/efectos, aislamiento, evidencias y participantes definidos; autorización vigente identificada; infraestructura disponible; presupuesto acordado si hay reintentos automáticos |
| G2 — preparación/RED | Caracterización necesaria ejecutada/revisada; corrección o comportamiento funcional nuevo con fallo atribuible anterior a cambios productivos; pruebas y manifiesto original congelados; handoff completo |
| G3 — GREEN | Mismo caso RED y regresiones acordadas PASS sin omisiones; rutas y bytes de pruebas/fixtures/auxiliares/preparación idénticos a G2; producción mínima dentro de propiedad; resultado persistido |
| G4 — refactor/revisión | Refactor omitido con motivo o autorizado, justificado y verificado; revisión proporcional e independiente cuando sea exigible sobre snapshot estable; sin bloqueadores abiertos; invalidaciones registradas |
| G5 — verificación final | Matriz criterio → control/inspección → evidencia vigente; controles obligatorios satisfechos; contenido completo, incluidos archivos nuevos, y documentación revisados; entradas/entorno contrastados; brechas explícitas |
| G6 — cierre autorizado | Evidencia persistida/contrastada; aceptación dentro del alcance aprobado; estado de cambios reportado y aprobación humana de cierre obtenida; permisos de versionado/distribución/despliegue independientes |

Un gate puede estar satisfecho, bloqueado o no aplicable con motivo explícito.
No declarar cierre con un control obligatorio pendiente. Las excepciones se
justifican en el contrato aprobado, no se inventan para superar fallos. La
autorización anticipada de fases permite avanzar sin preguntas repetidas solo
cuando sus condiciones técnicas y registros se satisfacen.

## RED y excepción legítima

- RED de ejecución: el caso se prepara y ejecuta correctamente, pero falla por el
  defecto o comportamiento aprobado ausente. Conservar caso, baseline productiva,
  entradas, comando, esperado/observado, código y salida causal.
- RED de contrato estático: únicamente con contrato y fallo intencional
  expresamente aprobados, diagnóstico atribuible e infraestructura operativa.
- Sintaxis accidental, instalación, dependencia ausente, infraestructura o fallo
  ajeno no son RED válido. Una caracterización PASS no reproduce un defecto.
- Documentación, infraestructura o refactor sin cambio funcional pueden justificar
  RED no aplicable, con controles adecuados y caracterización previa cuando sea
  necesaria. No usar esta excepción para correcciones o funciones nuevas.
- Evidencia anterior puede aceptarse tras comprobar fuente, causalidad, baseline
  y relación con las pruebas entregadas. Sigue siendo APORTADA; una aceptación
  humana no la convierte en ejecución actual ni repone datos ausentes.

## Integridad, vigencia y revisión

Antes de producción, registrar lista ordenada y SHA-256 de pruebas del incremento
y suite que se preserva, incluidos fixtures, auxiliares y preparación. Registrar
aparte configuración, scripts y dependencias pertinentes del control. Verificar
que producción sigue siendo la que produjo RED. Después de GREEN/refactor y
antes del cierre comparar contenido, altas y bajas, incluidos archivos nuevos.
Las huellas demuestran igualdad de bytes, no suficiencia de expectativas,
aislamiento o cobertura; revisar también conteos y omisiones.

Si una expectativa parece incorrecta, desarrollo informa y espera. El coordinador
organiza revisión y obtiene decisión humana si cambian criterios; devuelve la
propiedad a pruebas, conserva historia, congela de nuevo y demuestra RED para el
comportamiento pendiente antes de otro cambio productivo. No corregir
retrospectivamente el manifiesto ni presentar un GREEN nuevo como el anterior.

Cada control/revisión identifica entradas transitivas pertinentes, configuración,
pruebas y entorno. Una revisión referida solo a una revisión de versionado no
identifica cambios locales. En copias temporales demostrar igualdad de entradas
y aislamiento de salidas. Reutilizar resultados solo si recursos, entradas y
supuestos siguen vigentes; cambios documentales sin efecto funcional solo
invalidan sus comprobaciones dependientes. Una revisión de delta puede conservar
la anterior enlazada.

El coordinador revisa siempre el contenido completo. Complejidad significativa,
contratos compartidos o riesgo de integridad/persistencia requieren revisión de
código independiente. Cambios de responsabilidades, identidad, esquema o flujo
de datos requieren evaluar arquitectura; límites de confianza, entradas externas,
datos sensibles o recuperación requieren evaluar seguridad. Justificar selección
y exclusiones en G1. Documentación o cambios pequeños de bajo riesgo pueden
admitir revisión del coordinador si el contrato lo permite. Autoevaluación no es
independencia; no rebajar el riesgo para suplir un revisor ausente.

Un hallazgo bloqueante reabre el [Feedback Loop](WORKFLOW.md). Una herramienta
de [verificación determinista](DETERMINISTIC_VERIFICATION.md) no decide gates,
certifica aprobación humana ni transforma un control fallido en PASS.
