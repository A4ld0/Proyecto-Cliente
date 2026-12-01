# Supabase local de pruebas

La instancia `supabase-testbed` ejecuta Auth, PostgreSQL, REST, Storage y
Realtime en Docker. El esquema local se reconstruyó con los contratos de
Angular y el SQL histórico de catálogo. Usa exclusivamente datos ficticios.
La comparación con la exportación completa de PrintLab queda pendiente.

## Ejecutar desde un clon limpio

Con Docker Desktop arrancado y Node.js 24, ejecutar desde la raíz:

```bash
npm ci
npm run db:start
npm run db:reset
npm run test:integration
npm run db:stop
```

`db:reset` borra los datos de la instancia local de pruebas, aplica las
[migraciones](migrations/) y carga el [catálogo ficticio](seed.sql). La batería
crea sus cuentas ficticias mediante Auth y consulta la configuración local de
forma interna. La API escucha en `http://127.0.0.1:54321` y PostgreSQL en
`127.0.0.1:54322`. La primera ejecución descarga las imágenes de Docker.

La guía de pruebas describe el [workflow](../.github/workflows/supabase-integration.yml),
los [resultados](../docs/milestones/M4/integration-report.md) y las verificaciones
que aún requieren el esquema desplegado.
