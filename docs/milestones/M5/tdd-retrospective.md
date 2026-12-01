# M5 — Retrospectiva técnica

Este documento registra hechos observados durante el desarrollo asistido por
Codex. Las reflexiones personales y la participación real de cada integrante
deben completarse por el equipo; no se atribuyen contribuciones que no estén
registradas.

## Resultados observados

Las pruebas previas a la implementación obligaron a precisar qué significaba
buscar varias palabras: todas deben coincidir, aunque estén repartidas entre
nombre, descripción, categoría y etiquetas. El caso `diseno regalo` falló con
la búsqueda básica y pasó al normalizar tildes y ampliar los campos.

Congelar el arreglo en las pruebas de ordenamiento permitió comprobar que la
búsqueda no reordena los productos originales. También se verificó la estabilidad
de los empates, los cuatro órdenes y el catálogo vacío.

Las pruebas de límites definieron páginas de seis productos, redondeo de páginas
fraccionarias y manejo de cero, negativos, valores no finitos y catálogo vacío.
Las pruebas de componente detectaron que conservar la página al cambiar filtros
producía un estado distinto del esperado. Los seis cambios de filtro originales
se corrigieron antes de añadir los controles de pantalla.

El restablecimiento fallaba mientras conservaba texto y orden. Se probaron tanto
la operación del componente como el botón del estado vacío para recuperar los
productos y dejar los controles con sus valores iniciales.

Al revisar la guía se añadieron categoría, rango inclusivo y sugerencias. Esos
criterios quedaron escritos en el commit RED del ciclo 09 antes de implementarse.
El rango fija el mínimo dentro de los límites y las sugerencias respetan los
filtros, eliminan duplicados equivalentes y se limitan a cinco nombres.

## Dificultades y decisiones

- Los errores de compilación por métodos o funciones inexistentes fueron señales
  RED válidas al diseñar la API. Para comportamiento ya existente se exigieron
  fallos de aserción, como normalización y reinicio de página.
- Las pruebas de DOM en jsdom no expusieron el cambio de rol del campo al añadir
  sugerencias nativas. La aceptación en Chromium lo detectó y el Page Object se
  ajustó para localizar el control por su etiqueta. Esto mostró el valor de
  combinar pruebas del componente y de navegador.
- Separar búsqueda, orden y paginación en funciones puras permitió cubrir límites
  sin usar el backend. El componente conserva la composición y los controles.
- Se hizo un refactor pequeño con 47 pruebas de catálogo verdes, eliminando un
  método intermediario sin cambiar resultados. No se añadieron abstracciones
  para aumentar el número de fases.
- Las evidencias conservan una pausa entre sesiones. El tiempo transcurrido del
  historial no se presenta como tiempo efectivo de trabajo.

## Qué repetir y qué mejorar

Conviene repetir TDD para reglas combinadas y límites: permitió comprobar
requisitos precisos y proteger el refactor. Para una siguiente funcionalidad,
conviene cotejar toda la opción de la guía al definir los criterios iniciales,
además de validar temprano los controles con sugerencias en un navegador real.

El resultado final tiene 59 pruebas nuevas de M5, diez ciclos Red/Green y un
refactor registrados. Las 201 pruebas Angular y los 17 escenarios BDD pasaron;
la cobertura global no disminuyó. El cierre técnico local está documentado en
[tdd-process.md](tdd-process.md). Quedan la revisión independiente y el CI del PR.

## Preparación del equipo

Integrantes 2 y 4 pueden explicar los ciclos y límites; Integrante 3, demostrar
los controles y los Page Objects; Integrante 1, presentar trazabilidad y evidencia;
Integrante 5, relacionar la búsqueda local con las mediciones de rendimiento.
Cada persona debe añadir su reflexión propia y poder explicar el resultado
durante el ensayo. Esta distribución es una propuesta de presentación.
