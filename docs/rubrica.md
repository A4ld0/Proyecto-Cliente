# Matriz de cumplimiento

Fecha de revisión: 30 de noviembre de 2026. Entrega: **2 de diciembre de 2026**.

Fuentes: [rúbrica de 30 puntos](rubricas/README.md) y
[guía general M1–M7](https://github.com/jp-garduno/software-testing-fall-2026/tree/main/team-project).
La verificación local acredita una ejecución en la copia de trabajo. Un criterio que requiere
Actions, aprobación o presentación permanece pendiente hasta tener esa evidencia.

## Rúbrica de entrega

| ID | Responsable | Estado | Evidencia disponible | Condición para cerrar |
| --- | --- | --- | --- | --- |
| R1: documentación (5) | Integrante 1 | Ocho apartados verificados en el repositorio | [Documentación](../DOCUMENTACION.md), [README](../README.md), [14 capturas](capturas/), [guía de pruebas](pruebas.md), [contribución](../CONTRIBUTING.md). | Mantener enlaces y comandos reproducibles al cerrar la entrega. Los ocho apartados y las capturas están versionados. |
| R2: revisiones (3) | Integrantes 1 y 4 | Verificado en GitHub | [Aprobación de #2](https://github.com/A4ld0/Proyecto-Cliente/pull/2#pullrequestreview-6082846239), [aprobación de #3](https://github.com/A4ld0/Proyecto-Cliente/pull/3#pullrequestreview-6082874805). | Ambos aprobados por Luis-045 y fusionados en main el 26 de noviembre: #2 con tres checks exitosos y #3 con seis. |
| R3: análisis estático (4) | Integrante 4 | Verificado en main | [ESLint](../eslint.config.js), [workflow Lint](../.github/workflows/lint.yml), [ejecución exitosa](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/45930941644). | Mantener el check en cada PR y volver a verificarlo cuando cambie la versión revisada. |
| R4: unitarias e integración (5) | Integrante 2 | Frontend verificado en main; 27 integraciones aprobadas en Supabase local | [Pruebas de aplicación](../src/app/), [workflow Tests](../.github/workflows/tests.yml), [reporte M4](milestones/M4/integration-report.md). | Ejecutar el nuevo workflow en GitHub y registrar su evidencia al abrir el PR de M4. |
| R5: cobertura (3) | Integrante 4 | Verificado en main con reportes | [Workflow](../.github/workflows/coverage.yml), [comparador](../scripts/check-coverage.mjs), [pruebas del comparador](../scripts/check-coverage.test.mjs), [ejecución y artifact](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/45931470766). | El check compara base/PR y rechaza caídas o valores menores a 90%. Las 12 verificaciones y el guardado de reportes pasaron en #4. |
| R6: sistema (5) | Integrante 3 | CI de M6 aprobado; integración a main pendiente | [5 features y 5 Page Objects](../system-tests/README.md), [reporte M6](milestones/M6/e2e-test-report.md), [PR #7](https://github.com/A4ld0/Proyecto-Cliente/pull/7), [CI de sistema](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/46558187023). | #6 se fusionó en la rama de #5; #7 dirige esos mismos cambios a main y pasó cinco workflows. M5 añade dos escenarios: 17/17 locales con backend simulado. Revisar e integrar cada bloque. |
| R7: presentación (5) | Todo el equipo | Pendiente | [Roles y cronograma](implementacion.md). | Materiales, ensayo y participación real de los cinco integrantes. |

## Entregables adicionales de la guía general

| Hito | Responsable | Estado | Trabajo pendiente y aceptación |
| --- | --- | --- | --- |
| M1: propuesta | Integrante 1 | Documentación preparada | [Propuesta](milestones/M1/proposal.md), 15 requisitos, arquitectura, esquema preliminar, riesgos y cronograma. Completar identidades/contactos provisionales y cotejar el esquema desplegado. |
| M2: base y proceso | Integrante 4 | Parcial | [Reporte de configuración](milestones/M2/setup-report.md), [contribución](../CONTRIBUTING.md), hooks, plantilla de PR y workflow preparados. Pendientes licencia, colaboradores, contribuciones de todos y protección remota verificada. |
| M3: caja negra | Integrantes 1 y 2 | Diseño preparado; ejecución pendiente | [Plan](milestones/M3/test-plan.md), [28 casos detallados](milestones/M3/test-cases.md), EP/BVA, decisiones, estados, datos CSV/JSON y 12/12 requisitos altos trazados. El cierre de ejecución se registra aparte. |
| M4: caja blanca | Integrante 2 | 27/27 integraciones aprobadas en el modelo local | [Migraciones y datos ficticios](../supabase/README.md), [reporte y evidencia](milestones/M4/integration-report.md), [workflow de integración](../.github/workflows/supabase-integration.yml). Pendientes la ejecución en GitHub Actions y el cotejo con el esquema desplegado de PrintLab. |
| M5: TDD | Integrantes 2 y 4 | Implementado; cinco workflows aprobados en la primera versión de #8 | [Especificación](milestones/M5/feature-spec.md), [proceso y 21 ejecuciones](milestones/M5/tdd-process.md), [retrospectiva](milestones/M5/tdd-retrospective.md). Diez ciclos con 20 commits Red/Green y un refactor. Los logs del primer SHA confirman 201 pruebas Angular y 17 escenarios BDD aprobados. Se añadieron regresiones para la selección de sugerencias y el filtro de precio sin máximo. [PR #8](https://github.com/A4ld0/Proyecto-Cliente/pull/8) en borrador, SHA [01079f7](https://github.com/A4ld0/Proyecto-Cliente/commit/01079f7348280f093f547036361b6c0e8d95f04b). CI: [Coverage](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/46561946843), [System tests](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/46561946927), [Lint](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/46561946973), [Tests](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/46561947023), [Quality hooks](https://github.com/A4ld0/Proyecto-Cliente/actions/runs/46561946958). #7 integrado en main. Pendientes: revisión independiente de #8 e integración de M5 mediante un commit de merge. |
| Datos parametrizados | Integrante 2 | Implementación preparada | [JSON externo](../tests/data/registration-cases.json) consumido por [18 variantes de registro](../src/app/features/auth/registration-data.spec.ts). [CSV y gestión de datos](../tests/data/test-data.md) para los casos documentados. Verificar en el CI del nuevo PR. |
| M6: sistema | Integrante 3 | Implementado; CI de #7 aprobado | [Reporte](milestones/M6/e2e-test-report.md): 5 features, 15 escenarios y 5 Page Objects. Los cinco workflows de #7 pasaron; falta su revisión e integración a main. M5 conserva esos casos y añade dos escenarios. |
| M7: rendimiento y entrega | Integrante 5 | Pendiente | Planes JMeter de carga, estrés y picos, resultados y recomendaciones; informe de 15–20 páginas, presentación de 12–15 diapositivas y reflexión individual. |

## Evidencia y actualización

- [Reporte histórico del 21 de noviembre](reportes/2026-11-21.md): evidencia de las ramas originales.
- [Verificación de la integración del 26 de noviembre](reportes/2026-11-26.md): 124 pruebas, 12 verificaciones del comparador, cuatro escenarios BDD y compilación local.
- [Guía para ejecutar y consultar resultados](pruebas.md): comandos reproducibles y ubicación de reportes.
- Añadir a cada cierre el enlace del PR, el SHA revisado, la ejecución de CI y la revisión aprobada.
- Actualizar esta tabla al terminar cada bloque del [plan](implementacion.md).
- Las pruebas de M4 usan Supabase local con datos ficticios. La evidencia local está vinculada en el reporte de M4.
