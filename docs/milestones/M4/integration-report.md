# M4 — Integración con Supabase local

Ejecución del **1 de diciembre de 2026** con Node.js 24, Docker y Supabase CLI
3.4.0. La base se recreó con tres migraciones y un catálogo ficticio antes de
ejecutar la batería. Resultado **27 aprobadas, 0 fallidas, 0 omitidas**.
[Salida TAP](evidence/local-run.tap) · [Comandos de ejecución](../../../supabase/README.md)

| Casos | Flujo | Aprobadas |
| --- | --- | ---: |
| M4-01–05 | Registro, perfil, sesión, credenciales y renovación de Auth | 5 |
| M4-06–15 | Catálogo REST, persistencia entre sesiones, solicitudes y aislamiento por rol | 10 |
| M4-16–22 | Cotizaciones, precio/plazo, aceptación concurrente, rechazo y pedidos | 7 |
| M4-23–27 | Adjuntos, tipos MIME, permisos, avatares e imágenes de catálogo | 5 |

## Resultados que requieren cotejo con PrintLab

| Punto | Resultado en la instancia local |
| --- | --- |
| Adjuntos | Angular construye una URL pública. M4-23 descargó el archivo ficticio sin sesión y M4-24 confirmó que otro cliente no puede cargar en esa solicitud. |
| Precio y plazo en cero | Las restricciones locales reproducen el mínimo de uno del formulario. M4-17 y M4-18 rechazan cero. El plazo opcional admite `null`. |
| Perfil inactivo | M4-14 puede consultar el estado de su propio perfil y verifica que RLS excluye sus solicitudes y deniega nuevas altas. |

Las migraciones incluyen `profiles`, `catalog_products`, `requests`, `quotes`
y `orders`, las RPC `accept_quote` y `reject_quote` y los tres buckets que
usa Angular. La fuente es el código de aplicación y el SQL histórico del
catálogo (`153daa0`). La exportación de PrintLab permitirá comparar las tablas,
funciones, políticas y configuraciones de Storage del entorno desplegado.
Los tres resultados de la tabla corresponden a las reglas locales.

El [workflow Supabase integration](../../../.github/workflows/supabase-integration.yml)
recrea la base y conserva el TAP como artifact. Su ejecución en GitHub Actions
queda pendiente hasta publicar la rama y abrir el PR.

## Cobertura de Angular

`npm run test:coverage` aprobó las **204 pruebas de Angular**. El reporte de
V8 registró 99,30 % de sentencias, 99,21 % de líneas, 100 % de funciones y
96,41 % de ramas. Estas métricas corresponden a `src/app/`. Los casos
M4-01 a M4-27 verifican el comportamiento del backend por API.
