# M5 — Proceso TDD del catálogo

Revisión local: **30 de noviembre de 2026**. Funcionalidad: opción C, Search and
Filtering. [Especificación y diez criterios de aceptación](feature-spec.md).

## Historial y ejecución

Los tests se escribieron y ejecutaron antes de implementar cada incremento.
El historial conserva **20 commits Red/Green y un commit de refactor**, además
de la especificación y de la validación de sistema. La base de este trabajo es
el código M6 `508e1c2`. Se debe integrar con un commit de merge para conservar
los estados intermedios como evidencia del proceso.

El trabajo comenzó el 26 de noviembre y se retomó el 30 después de una pausa.
Las marcas UTC originales, comandos, códigos de salida y SHA anteriores a cada
ejecución están en [runs.jsonl](evidence/runs.jsonl). Ese intervalo incluye la
pausa y no representa horas de trabajo continuo. Hay **21 ejecuciones de ciclo**:
diez RED con salida 1, diez GREEN con salida 0 y un REFACTOR con salida 0.

| Ciclo / aceptación | RED | GREEN | Evidencia y resultado GREEN |
| --- | --- | --- | --- |
| 01: búsqueda básica, AC-01 | [f0336b4](https://github.com/A4ld0/Proyecto-Cliente/commit/f0336b4) | [547577e](https://github.com/A4ld0/Proyecto-Cliente/commit/547577e) | [RED](evidence/01-red.log), [GREEN](evidence/01-green.log): 4 pruebas. |
| 02: tildes, palabras y campos, AC-02 | [6da6369](https://github.com/A4ld0/Proyecto-Cliente/commit/6da6369) | [abee662](https://github.com/A4ld0/Proyecto-Cliente/commit/abee662) | [RED](evidence/02-red.log), [GREEN](evidence/02-green.log): 10 pruebas. |
| 03: orden estable sin mutación, AC-03 | [ab3abfa](https://github.com/A4ld0/Proyecto-Cliente/commit/ab3abfa) | [39642cb](https://github.com/A4ld0/Proyecto-Cliente/commit/39642cb) | [RED](evidence/03-red.log), [GREEN](evidence/03-green.log): 19 pruebas. |
| 04: paginación y límites, AC-04 | [e4c0b99](https://github.com/A4ld0/Proyecto-Cliente/commit/e4c0b99) | [755800f](https://github.com/A4ld0/Proyecto-Cliente/commit/755800f) | [RED](evidence/04-red.log), [GREEN](evidence/04-green.log): 29 pruebas. |
| 05: composición en Angular, AC-05 | [c045202](https://github.com/A4ld0/Proyecto-Cliente/commit/c045202) | [2e8250e](https://github.com/A4ld0/Proyecto-Cliente/commit/2e8250e) | [RED](evidence/05-red.log), [GREEN](evidence/05-green.log): 3 pruebas del flujo. |
| 06: volver a primera página, AC-06 | [3179d5e](https://github.com/A4ld0/Proyecto-Cliente/commit/3179d5e) | [d8f8670](https://github.com/A4ld0/Proyecto-Cliente/commit/d8f8670) | [RED](evidence/06-red.log): 6 fallos de comportamiento; [GREEN](evidence/06-green.log): 9 pruebas del flujo. |
| 07: controles etiquetados, AC-07 | [a890cac](https://github.com/A4ld0/Proyecto-Cliente/commit/a890cac) | [05a8aae](https://github.com/A4ld0/Proyecto-Cliente/commit/05a8aae) | [RED](evidence/07-red.log): faltaban controles; [GREEN](evidence/07-green.log): 11 pruebas del flujo. |
| 08: restablecimiento, AC-08 | [57ea472](https://github.com/A4ld0/Proyecto-Cliente/commit/57ea472) | [0d827e2](https://github.com/A4ld0/Proyecto-Cliente/commit/0d827e2) | [RED](evidence/08-red.log): búsqueda y orden seguían activos; [GREEN](evidence/08-green.log): 13 pruebas del flujo. |
| 09: categoría y rango inclusivo, AC-09 | [2736ca6](https://github.com/A4ld0/Proyecto-Cliente/commit/2736ca6) | [b854725](https://github.com/A4ld0/Proyecto-Cliente/commit/b854725) | [RED](evidence/09-red.log), [GREEN](evidence/09-green.log): 21 pruebas del flujo. |
| 10: sugerencias filtradas y únicas, AC-10 | [4cbbe76](https://github.com/A4ld0/Proyecto-Cliente/commit/4cbbe76) | [89458b0](https://github.com/A4ld0/Proyecto-Cliente/commit/89458b0) | [RED](evidence/10-red.log), [GREEN](evidence/10-green.log): 64 pruebas de catálogo. |

En los primeros incrementos, la ausencia de una función exportada o de un método
produce errores de compilación esperados. Los ciclos 02, 06, 07 y 08 también
muestran fallos de aserción sobre comportamiento existente. Se comprobó el
motivo del fallo antes de registrar cada fase como RED.

Después de AC-08 se eliminó un método privado que solo envolvía la paginación:
[b9d7bd9](https://github.com/A4ld0/Proyecto-Cliente/commit/b9d7bd9).
Las [47 pruebas de catálogo existentes en ese momento](evidence/08-refactor.log)
permanecieron verdes. Los ciclos 09 y 10 ampliaron la especificación antes de
implementar categoría, rango y sugerencias al cotejar la opción C completa.

## Validación final

Código de aplicación final: `89458b0`; aceptación en Chromium incorporada en
`31ca33c`. La documentación posterior conserva ese código.

| Comprobación | Resultado |
| --- | --- |
| `npm run test:coverage` | **201/201 pruebas**, 19 archivos; 59 casos nuevos de M5. [Consola](evidence/final-coverage.log). |
| `npm run test:system:check` | TypeScript de steps, fixtures y Page Objects aprobado. |
| `npm run lint` | Aprobado, incluyendo TypeScript y plantillas. |
| `npm run test:system` | **17/17 escenarios**, cinco features y cinco Page Objects; 17,5 s de ejecución. [Consola](evidence/final-system.log). |
| `npm run build` | Compilación de producción aprobada. [Consola](evidence/final-build.log). |

Los 201 casos incluyen las 142 pruebas existentes; no se contabilizan todos como
pruebas unitarias ni como integración real de BD. Los 17 escenarios conservan
los 15 de M6 y añaden dos recorridos de búsqueda, paginación, categoría, precios
y sugerencias. Estos recorridos usan Angular real y Supabase simulado.

| Métrica | Base de 142 pruebas | Resultado final |
| --- | --- | --- |
| Sentencias | 1766/1779, 99,26% | 1838/1851, **99,29%** |
| Líneas | 1561/1574, 99,17% | 1622/1635, **99,20%** |
| Funciones | 476/476, 100% | 499/499, **100%** |
| Ramas | 1029/1069, 96,25% | 1060/1100, **96,36%** |

El comparador `scripts/check-coverage.mjs` aprobó la comparación con las razones
exactas: ninguna métrica disminuyó y todas superan el mínimo del 90%.
[Resumen medido](evidence/final-validation.json). Tanto `catalog-query.util.ts`
como `catalog-page.component.ts` alcanzan 100% en las cuatro métricas.

La compilación conserva la advertencia de tamaño del bundle inicial: 530,98 kB
frente al objetivo de aviso de 500 kB. La primera compilación estuvo bloqueada
por resolución de las fuentes de Google; la ejecución final con red pasó.

## Aceptación en navegador y límites

Los dos escenarios nuevos de [catalog.feature](../../../system-tests/catalog.feature)
verifican el contador, las tarjetas visibles, los extremos de paginación, el
restablecimiento y las sugerencias después de filtrar. En la primera ejecución
el Page Object buscaba `searchbox`; Chromium expone un `combobox` cuando el
campo tiene `datalist`. Se corrigió el selector para usar la etiqueta visible.
[Fallo observado](evidence/acceptance-selector-failure.log) y
[ejecución final aprobada](evidence/final-system.log).

![Catálogo con los controles nuevos y paginación](evidence/catalog-search.png)

Este bloque no ejecuta RLS, RPC, Storage ni persistencia real. Esas verificaciones
pertenecen a M4 y siguen pendientes en el entorno Supabase aislado.

## Correcciones de la revisión del PR

La primera versión del [PR #8](https://github.com/A4ld0/Proyecto-Cliente/pull/8)
pasó los cinco workflows de CI. El reporte anterior conserva los resultados
de esa versión. En la revisión posterior se escribieron dos pruebas de
regresión que fallaron con el código original. La corrección muestra
sugerencias seleccionables aunque coincidan por otro campo y permite fijar
el mínimo sin aplicar un máximo implícito. La aceptación de Chromium cubre la
selección con el teclado y un producto de más de 300 MXN. La revisión
independiente sigue pendiente.

## Reproducción

```bash
npm ci
npm run test:ci -- --include 'src/app/features/catalog/*.spec.ts'
npm run test:coverage
npm run test:system:check
npm run test:system
npm run lint
npm run build
git log --reverse --oneline 508e1c2..feat/tdd-catalog-search
```

Para examinar una fase histórica, usar `git show <sha>` y consultar su log.
Los commits RED contienen fallos intencionales; el estado final de la rama está
en verde. El [registrador PowerShell](../../../scripts/record-tdd.ps1) reproduce
el mecanismo utilizado para registrar ciclos y evita sobrescribir una fase.
El comando, la marca UTC y el SHA guardados describen la ejecución original;
las rutas locales se sustituyen por `<repo>` en las copias de consola.
