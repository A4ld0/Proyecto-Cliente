# M5 — Búsqueda, ordenamiento y paginación del catálogo

Se implementa un flujo de la opción **Search and Filtering** de M5 sobre el
catálogo existente. Antes de este bloque solo había filtros por material, color
y precio; búsqueda, ordenamiento y paginación son funcionalidad nueva.
No requiere modificar el backend ni altera la cotización definitiva.

## Requisitos y aceptación

| ID | Comportamiento verificable |
| --- | --- |
| AC-01 | Buscar por texto de nombre o descripción sin distinguir mayúsculas; entrada vacía conserva todos los productos disponibles. |
| AC-02 | Ignorar tildes y espacios repetidos; buscar todas las palabras, aunque aparezcan en campos distintos de nombre, descripción, categoría o etiquetas. |
| AC-03 | Ordenar por precio ascendente, descendente o nombre; conservar el orden de origen como opción inicial y no mutar los datos recibidos. |
| AC-04 | Mostrar seis productos por página, limitar páginas fuera del rango y manejar catálogo vacío sin errores. |
| AC-05 | Combinar texto, orden y filtros actuales con contador y página visibles correctos. |
| AC-06 | Al cambiar texto, orden, material, color o precio, volver a la primera página. |
| AC-07 | Usar controles etiquetados de búsqueda, orden y paginación; limitar los botones de avance y retroceso en sus extremos. |
| AC-08 | Restablecer filtros borra texto y orden, reinicia página y recupera los productos. |
| AC-09 | Filtrar por categoría y límites de precio opcionales e inclusivos; dejar un límite vacío permite filtrar por el otro. Mantener límites válidos y reiniciar la página al cambiar el rango o la categoría. |
| AC-10 | Mostrar hasta cinco nombres únicos como sugerencias para texto no vacío, respetando los filtros vigentes, y permitir seleccionarlas con teclado o puntero aunque la coincidencia provenga de otro campo. |

La búsqueda es local sobre los productos activos recibidos por la aplicación.
No se ofrece búsqueda sobre registros que el servidor no devolvió ni paginación
de servidor. Se conserva el comportamiento de catálogo de respaldo ya existente.

## Plan de ciclos

1. Búsqueda básica (AC-01).
2. Normalización y coincidencia entre campos (AC-02).
3. Ordenamiento sin mutación (AC-03).
4. Paginación y límites (AC-04).
5. Composición en el componente (AC-05).
6. Reinicio por cambio de filtro (AC-06).
7. Controles reales en navegador (AC-07).
8. Restablecimiento completo (AC-08).
9. Categoría y rango de precios (AC-09), al cotejar todos los puntos de la opción C.
10. Sugerencias de búsqueda (AC-10).

Cada ciclo comienza con una prueba fallida ejecutada y registrada antes de
implementar. Los refactors se hacen con pruebas verdes. Los commits RED se
conservan en la rama; solo el estado final aprobado se propone para integrar.
Las evidencias de consola se guardan en `evidence/`, con metadatos de ejecución,
comando, salida y SHA anterior; el reporte final relaciona los commits reales.
