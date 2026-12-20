# Incorporación de AEK en GymTracker

AEK candidata interna 0.1.0, commit `fedaddce95fc0ea740ef7f3a9a94dcaaea96eb0a`.
Consumidor previo: `071d72e4ceb18592bd08e5315bb74377a8d344ca`.
G1 aprobado por el PO el 2026-12-18, con una entrega INT-002–006 y RED funcional
no aplicable. Estos incrementos no se añaden al backlog ni inician GT-FEAT-01.

La política de [AGENTS](../AGENTS.md) y el [contexto](../project-context.toml)
aportan las reglas del producto y permisos. El único procedimiento activo es
[engineering-tdd-workflow](../.agents/skills/engineering-tdd-workflow/SKILL.md)
con sus siete contratos core y seis perfiles `engineering_*` en `.codex/agents/`.
El payload se copia íntegro, con archivos independientes y sin consultas en
ejecución al repositorio AEK, symlinks, hardlinks, submódulos o descargas.

[Procedencia por archivo](aek-components.lock.json) identifica origen, destino,
commit y SHA-256 de los 18 componentes, adaptaciones consumidoras y las trece
rutas retiradas. [Evidencia única](engineering-evidence/AEK-INTEGRATION/20261218-01/evidence.md)
conserva controles, revisión, discovery, presupuesto y punto de continuación.
No se repiten aquí resultados; consulte ese registro para el estado real.

## Reglas conservadas y fuentes históricas

| Política anterior | Ubicación vigente |
| --- | --- |
| AGENTS §§1–3: producto, stack, idiomas | Mismas secciones y contexto project/technology/architecture |
| §4: preparación, aprobación, cambios mínimos y entrega | §4 y core WORKFLOW/QUALITY_GATES; autorización vigente sin preguntas redundantes |
| §§5–8: arquitectura, datos, offline/PWA y calidad | Mismas secciones; contexto architecture/security; AC-022 explícito |
| §9: pruebas, aislamiento y límites | §9, contexto quality/security y estrategia específica; controles proporcionados al riesgo |
| §§10–11: permisos y Git | Mismas secciones; contexto permissions; G6 separado de commit/publicación |
| §12: colaboración/ECC | §12, skill/HANDOFF; perfiles genéricos, ECC opcional, independencia real |
| §13: definición de terminado | Misma sección y core G5/G6; ninguna aceptación implícita |

`AGENT_WORKFLOW.md` permanece intacto como antecedente del procedimiento propio.
La sección «Metodología RED/GREEN/REFACTOR» de `TESTING_STRATEGY.md` tampoco define
un segundo procedimiento vigente. Infraestructura, fixtures, aislamiento, controles
y límites de esa estrategia siguen siendo fuentes específicas, contrastando
sus estados antiguos con cierres posteriores en `ENGINEERING_BACKLOG.md`.
Auditoría, backlog y `engineering-evidence/` conservan sus bytes y procedencia;
ninguna autorización histórica concede permiso actual. Los enlaces de esas
fuentes a perfiles/skill retirados se resuelven por `retired_components` y Git
en el baseline, sin reescribirlos ni afirmar que la ruta retirada sigue activa.

Se mantienen DP aprobadas, borradores de revisión 2 y P-001–P-012 abiertas.
AC-022 exige autorización y respaldo/recuperación antes de cada cambio de esquema
afectado; ensayos sintéticos anteriores no autorizan migraciones reales.

## Validación y límites

Una comprobación estructural/conservación, una revisión independiente consolidada,
discovery real en sesión nueva y un único `npm test` final (85 casos existentes).
No repetir workflow-tools ni simulaciones de gates; sin build, typechecks o
navegador/PWA en esta entrega. Discovery se registra solo tras observar los seis
nombres exactos y la skill en la sesión nueva; el catálogo anterior no lo acredita.
Si requiere reiniciar Codex, reanudar desde la evidencia sin repetir diagnóstico.

La suite usa Node/jsdom y fake-indexeddb nuevos por prueba: no acredita recarga
real ni offline/PWA. Gates procedurales y restricciones de roles no son enforcement
ni sandbox. La CLI opcional requiere Node 22/Git y `.git` directorio con HEAD;
no usar worktrees enlazados para sus manifiestos. No ejecutar el verificador del
repositorio AEK: escribe resultados allí. `HIST-COMPARE` sigue sin resolver con
2/2 agotado y no se reintenta. Cada bloqueador nuevo permite una sola corrección;
si no se resuelve, detenerse y pedir la decisión necesaria.

Conservar [NOTICE](../.agents/skills/engineering-tdd-workflow/NOTICE.md), incluido
MIT de las partes ECC. No hay licencia pública general del kit: incorporación
interna local únicamente, sin publicación ni relicenciamiento. La procedencia
histórica GymTracker `2cced076…` indicada por NOTICE no sustituye el commit AEK
incorporado ni el baseline consumidor.

## Recuperación selectiva y actualizaciones

No se crean copias históricas: los trece componentes y AGENTS originales están
íntegros en el baseline Git fijado. Antes de revertir, detener escritores y
contrastar cambios posteriores; nunca sobrescribir trabajo ajeno ni usar reset
global. Con la autorización de reversión vigente:

1. Leer `retired_components` del lock y recuperar exactamente sus trece rutas y
   `AGENTS.md` mediante `git restore --source=071d72e4ceb18592bd08e5315bb74377a8d344ca
   --worktree -- <rutas-exactas>`. Cada entrada conserva ruta y SHA-256 original.
2. Desactivar únicamente los 18 destinos de `components` después de comprobar
   que mantienen las huellas instaladas; si difieren, detener la reversión ciega.
   Eliminar solo esos archivos autorizados, sin borrado recursivo de directorios.
3. Mantener guía, contexto y lock como registro de incorporación revertida sin
   activarlos desde AGENTS restaurado; añadir el resultado a la evidencia única.
4. Abrir sesión nueva y comprobar la recuperación nativa de la configuración
   anterior. No tocar IndexedDB, código productivo, pruebas ni AEK.

Para actualizar AEK: aprobar commit/diferencias, preservar cambios consumidores,
copiar solo payload acordado, actualizar procedencia y verificar lo afectado.
El core instalado debe coincidir tanto con el paquete como con el core canónico
de esa revisión. No hay actualización automática ni dependencia del origen.
