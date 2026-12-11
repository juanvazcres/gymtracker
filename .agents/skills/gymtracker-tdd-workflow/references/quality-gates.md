# Quality gates v1.1

Condiciones de salida del [workflow](../SKILL.md), sin conceder permisos. Antes de cada cambio de fase, el orquestador guarda decisión, evidencia y bloqueadores en el [registro](evidence-template.md). Si no puede persistirlo en la ruta autorizada, no avanza.

| Gate | Evidencia mínima y condición de salida |
| --- | --- |
| G0 — tarea resuelta | HEAD/baseline y rama comprobados; índice, diff y no rastreados inspeccionados; ID GT y enlaces AUD/RF/RNF/HU/AC existentes o ausencia explícita; hechos, propuestas y decisiones pendientes separados |
| G1 — plan autorizado | Alcance/exclusiones, criterios, riesgos, rutas exclusivas, comandos/efectos, aislamiento, evidencias y participantes definidos; autorización identificada; infraestructura necesaria disponible; presupuesto acordado si habrá reintentos automáticos |
| G2 — preparación/RED | Caracterización necesaria ejecutada/revisada; para corrección/nuevo comportamiento funcional, fallo atribuible registrado antes de tocar producción; pruebas y manifiesto SHA-256 congelados, handoff completo |
| G3 — GREEN | Mismo objetivo RED ahora PASS, regresiones acordadas PASS sin omisiones; pruebas/fixtures/helpers/setup idénticos al manifiesto G2; diff productivo mínimo dentro de rutas; resultados guardados |
| G4 — refactor/revisión | Refactor omitido con motivo o justificado, autorizado y verificado; revisión proporcional sobre snapshot estable; sin bloqueadores abiertos; invalidaciones por cambios posteriores registradas |
| G5 — verificación final | Matriz criterio → prueba/inspección → evidencia vigente; controles requeridos satisfechos; documentación/diff completo revisados; huellas/entorno vinculan resultados al contenido final; pendientes explícitos |
| G6 — cierre autorizado | Evidencia persistida/contrastada; requisitos aprobados satisfechos en su alcance; estado Git reportado y permisos de cierre requeridos obtenidos; operaciones Git/publicación conservan autorización independiente |

## Aprobación, disponibilidad y automatización

G0–G6 y sus aprobaciones humanas se conservan. Registra separadamente autorización
vigente y disponibilidad técnica por fase: infraestructura, entradas originales
recuperadas, RED válido, propietario exclusivo libre, recursos conciliados y
ausencia de bloqueadores. Plan aprobado no equivale a fase lista; herramienta
disponible no equivale a permiso.

La [CLI local](automation.md) ayuda con estructura/igualdad, sin aprobar gates ni
ejecutar controles. Antes de GREEN congela inventario y SHA-256 originales;
compare/scope incluyen contenido, altas/bajas, índice y no rastreados no ignorados.
Comprueba aparte dependencias ignoradas/externas y entorno pertinente. Un digest
válido no acredita autenticidad o inventario semánticamente suficiente.

Al reanudar aplica automation.md: mismo baseline/alcance, evidencias originales,
agentes/recursos y dueño/identidad comprobados, controles vigentes o invalidados,
presupuesto acumulado y próxima acción permitida. No regeneres huellas perdidas
ni mates procesos por coincidencia de PID/puerto. Un control running/interrupted
o recurso unknown requiere conciliación fuera de la CLI; no acredita PASS ni
libera propiedad automáticamente.

## RED válido y excepciones

- RED de ejecución: el caso compila y se ejecuta; falla por el defecto o comportamiento aprobado ausente. Registra caso, comando, baseline productivo, huellas, esperado/observado, código y extracto causal.
- RED de tipos: solo con contrato estático y fallo intencional expresamente aprobados; registra diagnóstico atribuible. Errores de sintaxis, setup, dependencia, herramienta o regresión ajena no sirven.
- Caracterización puede comenzar en PASS. Documentación, infraestructura o refactor sin cambio funcional pueden justificar RED no aplicable en el plan, manteniendo controles apropiados y caracterización previa al refactor significativo. Nunca uses esta excepción para correcciones o funcionalidades nuevas.
- Evidencia anterior aportada puede evaluarse sin reproducir versiones históricas si se comprueban procedencia, resultado causal, baseline y vínculo con las pruebas entregadas. Permanece APORTADA; aceptar un reporte no sustituye esos datos técnicos. Un dato requerido ausente bloquea el gate.

## Integridad de pruebas y vigencia

Al aceptar RED y antes de GREEN, registra lista ordenada de rutas y SHA-256 de todos los archivos de pruebas del incremento y de la suite que debe preservarse, incluidos fixtures/helpers/setup. Registra aparte configuración del runner, scripts y lockfile como entradas de controles. Verifica que producción sigue siendo la del RED al comenzar la implementación.

Después de GREEN, refactor y antes del cierre, vuelve a obtener rutas y huellas. Compara altas, bajas y contenidos, incluidos archivos no rastreados. Una modificación inesperada bloquea G3/G5. Las huellas prueban igualdad de bytes, no suficiencia: revisa también expectativas, omisiones, aislamiento y conteos.

Si una prueba parece incorrecta, el Developer reporta y espera. El orquestador solicita revisión de la expectativa y decisión del PO si afecta criterios. Una corrección autorizada vuelve al propietario TDD; conserva el registro anterior, establece nuevas huellas y demuestra RED válido para el comportamiento pendiente antes de otro cambio productivo. No ajustes retrospectivamente el manifiesto ni presentes un nuevo GREEN como el anterior.

Cada control/revisión identifica sus entradas: código y dependencias transitivas pertinentes, pruebas, configuración, scripts/lockfile y entorno/versiones. Compara sus huellas con el contenido final; HEAD no identifica cambios sin commit. En una copia temporal, demuestra igualdad de entradas y aislamiento de salidas. No compartas recursos modificables que alteren el repositorio sin permiso.

Reutiliza resultados solo si entradas, recursos y supuestos siguen válidos. Cambios documentales ajenos al comportamiento no exigen repetir tests/builds; sí revisar documentación y nuevo diff. Cambiar producción invalida controles/revisiones dependientes. Una revisión del delta puede conservar la revisión anterior enlazada, si sigue siendo pertinente.

## Revisión proporcional

El orquestador revisa siempre el diff completo. Correcciones funcionales con riesgo de integridad/persistencia, contratos compartidos o complejidad significativa requieren revisión independiente de código. Añade arquitectura por cambios de flujo de datos, identidad, esquema, offline/PWA o responsabilidades; seguridad por límites de confianza, entradas externas o protección/recuperación afectados. Justifica selección/exclusiones en G1.

Documentación o incrementos pequeños de bajo riesgo pueden cerrar con revisión del orquestador si el plan lo admite. Una autoevaluación no es independiente. Si falta el revisor necesario, registra el bloqueo y solicita resolución; no rebajes el riesgo para eludirlo. Los revisores existentes son estáticos; sus conclusiones no acreditan ejecución.

## Feedback Loop ante bloqueadores

1. Detén la transición afectada y el cierre; registra hallazgo, fuente, snapshot, impacto y gate fallido. Conserva GREEN previo como histórico, sin declararlo aceptación final.
2. Diagnostica dentro del alcance autorizado: defecto productivo, prueba incorrecta, infraestructura, evidencia faltante o decisión de negocio. Asigna responsable y siguiente paso concreto; no repitas controles sin hipótesis.
3. Ante alcance/permisos nuevos o decisión del PO, presenta propuesta y espera autorización. Un bloqueador no se convierte en excepción por insistencia o falta de tiempo.
4. Para un defecto dentro de fases ya autorizadas, organiza nuevo ciclo: reproducer RED sobre GREEN previo, handoff/huellas nuevas, corrección mínima, GREEN y revisión del hallazgo/delta. No cambies producción sin ese RED. Para evidencia faltante, recupera/contrasta la fuente o ejecuta el control permitido; una huella calculada hoy no acredita otra anterior perdida.
5. Registra resolución/evidencia antes de reabrir el gate. Revalida lo afectado y conserva controles vigentes. Cuenta cada intento de resolver el mismo bloqueador contra el presupuesto acordado, sin reiniciarlo al cambiar agente/fase. Al agotarlo, detente y solicita decisión; sin presupuesto acordado, no inicies reintentos automáticos.

## Verification Loop final

Deriva controles de [TESTING_STRATEGY.md](../../../../docs/TESTING_STRATEGY.md), riesgo y permisos. Considera pruebas/regresión, tipos de producción y pruebas, lint disponible, build pertinente, datos/offline/PWA y revisión de seguridad/diff según alcance. No ejecutes comandos ECC sin revisar autorización y efectos.

En el baseline de v1 existen `npm test`, `npm run typecheck` y `npm run typecheck:tests`; lint utilizable, cobertura y E2E tienen brechas documentadas. El build escribe artefactos y requiere acordar destino/aislamiento. Verifica el estado actual antes de usar antecedentes; no instales herramientas para completar una tabla.

Registra PASS, FAIL, NO EJECUTADO o NO APLICA, con procedencia REAL/APORTADA/ESTÁTICA/PENDIENTE y motivo. Un control requerido sin evidencia bloquea, aunque no pueda ejecutarse; una brecha no requerida puede diferirse explícitamente sin declararla superada. No conviertas fake-indexeddb/remontaje en recarga real, ni inspección de artefactos en aceptación offline. Informa aceptación en entorno destino aparte, y verifícala solo si está autorizada.
