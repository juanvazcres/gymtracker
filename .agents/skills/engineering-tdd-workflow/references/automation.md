# Automatización local v1.1 — contrato

Contrato del adaptador para la CLI de lectura. Node.js 22 y módulos estándar
son dependencias de esta herramienta, no requisitos de la metodología. El contrato
neutral está en [DETERMINISTIC_VERIFICATION.md](../core/DETERMINISTIC_VERIFICATION.md).
Desde la raíz del consumidor, después de incorporar manualmente el adaptador:

```text
node .agents/skills/engineering-tdd-workflow/scripts/workflow-tools.mjs manifest
node .agents/skills/engineering-tdd-workflow/scripts/workflow-tools.mjs compare
node .agents/skills/engineering-tdd-workflow/scripts/workflow-tools.mjs scope
node .agents/skills/engineering-tdd-workflow/scripts/workflow-tools.mjs control
node --test .agents/skills/engineering-tdd-workflow/scripts/workflow-tools.test.mjs
```

Cada operación recibe un objeto JSON por stdin, sin flags ni comandos arbitrarios.
Emite un único objeto JSON por stdout. Código 0: comprobación satisfactoria;
1: diferencia de entradas o violación de alcance; 2: entrada inválida/error de
lectura. `ok` distingue ejecución válida de error; no expresa aprobación humana.
No escribe archivos, índices, evidencias ni estados. El orquestador persiste la
salida solo en destinos autorizados. Nunca redirigir hacia evidencias históricas.

## Rutas y Git

`root` es la ruta absoluta canónica de un repositorio ordinario con HEAD existente
y `.git` directorio. Un repositorio sin HEAD no está soportado: registrar esa
limitación, sin crear un commit inicial únicamente para satisfacer la CLI ni
fabricar una baseline. No admite repositorios bare, worktrees enlazados, submódulos,
partial clones/promisor (configuración incluso incluida y packs `.promisor`),
conflictos de índice, enlaces simbólicos ni archivos especiales en el inventario.
Se rechazan componentes simbólicos de root, metadatos `.git` y cada archivo.
Se inspecciona `.git` recursivamente sin seguir enlaces ni ejecutar hooks; esto
puede añadir coste en repositorios grandes. Los paths internos
usan `/`, son relativos, únicos y ordenados por comparación de cadenas JS; sin
componentes vacíos, `.`, `..`, `.git`, barras inversas, `:`, ni caracteres de control.
Los espacios, Unicode y metacaracteres de shell son datos, nunca instrucciones.

Git se invoca con `execFileSync`, sin shell, con entorno mínimo y configuración
global/sistema desactivada, `core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`,
`GIT_ALLOW_PROTOCOL` vacío y `GIT_NO_LAZY_FETCH=1`. El rechazo previo de partial
clones evita depender de que Git soporte esta última variable. Los protocolos
se bloquean aun si la configuración local permite uno en particular.
Operaciones fijas: `rev-parse --show-toplevel`, `rev-parse HEAD`, `ls-tree -rz
--full-tree HEAD`, `ls-files --stage -z`, `ls-files --others --exclude-standard -z`,
`config --includes --null --name-only --get-regexp '^(extensions\.partialclone|remote\..*\.promisor)$'`.
La consulta config se realiza antes de leer árboles; exit1 significa ausencia de
esas claves y es válido. Sus valores no se imprimen. Cualquier clave coincidente,
incluso promisor=false, se rechaza conservadoramente. Se rechazan además marcadores
`.promisor` en objetos Git antes de invocar Git.
No hay diff, diff externo, refresco ni escritura del índice. El binario se busca
solo en `/usr/bin:/bin`; no se heredan variables `GIT_*`, HOME o configuración de
shell. La creación de rama es una acción humana/orquestada separada de esta CLI.

## manifest

Entrada exacta: `{ "root": "/ruta/canónica" }`.
Salida: `{ "ok": true, "operation": "manifest", "manifest": M }`.

`M` tiene exclusivamente `version:1`, `kind:"manifest"`, `root`, `head` (OID
hexadecimal Git de 40 o 64 caracteres), `inventory`, `files`, `digest` (SHA-256).
`inventory` contiene tres listas ordenadas: `base`, `index`, `untracked`.
Las dos primeras usan registros `{path,mode,oid}`; untracked contiene strings.
Solo modos Git `100644` y `100755`. `files` contiene exactamente la unión de esas
tres listas, ordenada y sin duplicados: `{path,worktree}`; worktree es null para
ausente, o `{sha256,executable}`. El hash representa bytes; executable indica
cualquier bit ejecutable. Un no rastreado debe existir y no solaparse con index.
Un registro indexado ausente puede representar una baja sin preparar.

El inventario abarca HEAD, índice y todos los archivos no rastreados no ignorados,
incluidos archivos nuevos dentro de directorios nuevos. Esto conserva bajas
preparadas y cambios iniciales ajenos. No expande archivos ignorados nuevos ni
directorios vacíos; un input ignorado requerido debe detectarse y tratarse fuera
de este contrato antes de aprobar un control. No leer datos privados para
completar inventarios. Los archivos rastreados se incluyen aunque estén ignorados.

El digest es SHA-256 del JSON compacto con este orden de claves: version, kind,
root, head, inventory (base,index,untracked), files. Las claves de cada registro
siguen el orden descrito. Se valida esquema exacto y se normaliza el orden de
claves antes de calcular. Se rechaza digest incorrecto, inventario incompleto,
duplicados, orden incorrecto, entradas extra, OID/modos/hashes inválidos y
contradicciones entre inventario/files. Un digest no acredita autoría: alguien
puede falsificar conjuntamente inventario y digest. La captura exige escritores
detenidos; se contrasta inventario Git antes/después y metadatos al leer archivos.
No ofrece atomicidad contra un adversario que modifique el sistema concurrentemente.

## compare

Entrada exacta: `{ "before": M, "after": M }`.
Valida ambos manifiestos, mismo root y HEAD. No consulta ni modifica el disco.
Devuelve `equal` y listas `added`, `removed`, `changed`, ordenadas. Una diferencia
en contenido, ausencia, bit ejecutable o entrada de índice cambia la ruta. El
paso de archivo presente a eliminado es `removed`, incluso si HEAD retiene su
nombre en el inventario; la operación inversa es `added`. Cambios de índice con
worktree ausente quedan en `changed`. Las renombradas se representan como baja/alta.
No inventa un manifiesto anterior cuando falta. Root/HEAD distintos son error,
no una comparación de evidencia reutilizable.

## scope

Entrada exacta: `{ "before": M, "after": M, "allowed": ["ruta/exacta"] }`.
`allowed` es una lista ordenada, no vacía, sin duplicados, de archivos exactos;
no admite globs ni prefijos de directorio. Devuelve la comparación, `withinScope`
y `violations`. Un cambio inicial ajeno preservado byte a byte no es violación;
modificarlo después sí lo es. No revierte, restaura ni prepara archivos. Las rutas
de evidencias autorizadas se incluyen explícitamente cuando corresponda.

## control

Entrada exacta: `{ "record": C, "current": M }`. Sin ejecución ni consulta de
procesos. `C` usa exclusivamente estas claves:

```text
version: 1
kind: "control"
id, task: strings no vacíos sin caracteres de control
cycle: entero positivo
provenance: "REAL" | "APORTADA" | "ESTÁTICA" | "PENDIENTE"
status: "pending" | "running" | "passed" | "failed" | "interrupted"
command: array no vacío de strings (descriptor, jamás ejecutado)
cwd: ruta absoluta igual al root del manifiesto de entradas
executor: { id: string, profile: string }
inputs: M
startedAt, endedAt: null o fecha UTC exacta YYYY-MM-DDTHH:mm:ss.sssZ
exitCode: null o entero 0..255
resources: [{ id, kind, owner, locator, identity, state }]
```

Resources usa strings no vacíos y kind `process|directory|browser|server`, state
`active|released|unknown`; IDs únicos. `identity` registra una identidad verificable
fuera de la CLI (p.ej. PID más inicio real y token, ruta/perfil/origen/puerto);
`locator` es opaco, jamás se sigue ni ejecuta. Un PID o puerto aislado no demuestra
propiedad. No hay terminación de procesos, señales, limpieza o reanudación automática.

Pending exige tiempos/exit null; running inicio y fin/exit null; interrupted inicio
y fin con exit null; passed inicio/fin y exit 0; failed inicio/fin y exit 1..255.
Fin no anterior al inicio. Una salida "passed" con procedencia APORTADA sigue
siendo aportada. Se rechazan estados/fechas/campos desconocidos, incluidos campos
que pidan ejecutar comandos, y manifiestos inválidos. Los descriptores de comando
pueden contener texto hostil: se validan como datos sin interpretación.

Salida: `recordId`, `status`, `provenance`, `inputMatch`, `differences`, `resources`,
`requiresReconciliation` (running/interrupted o recurso active/unknown). Exit 1
si inputs difieren; un registro fallido con inputs iguales puede salir 0 porque
la estructura es válida, sin convertir su resultado en PASS. La CLI comprueba
estructura e igualdad; no certifica veracidad, suficiencia semántica, seguridad
absoluta ni aprobación de gates. El humano/orquestador decide vigencia técnica y
aprobación por separado.

## Reanudación

1. Recuperar autorización, baseline/rama, último evento persistente y manifiestos
   originales. Si falta una huella histórica requerida, bloquear; no reconstruirla.
2. Detener escritores; identificar agentes y recursos reales con dueño e identidad.
   Si no se puede comprobar propiedad/estado, conservar unknown y bloquear la fase
   dependiente. No terminar procesos por coincidencia de nombre, PID o puerto.
3. Capturar manifest actual; compare/scope contra la captura anterior auténtica.
   Clasificar diferencias e invalidar solo controles/revisiones afectados.
4. Validar registros con control. Contrastar fuera de la CLI salidas, procedencia,
   entorno, recursos y supuestos semánticos. Un control "running" no acredita PASS.
5. Persistir conciliación, propiedad liberada/aceptada, intentos usados/restantes,
   bloqueadores y próxima fase. Plan aprobado no implica fase técnicamente lista.
   Avanzar solo con gate registrado y permisos vigentes; conservar G0–G6.
