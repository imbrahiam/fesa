# Respaldo y recuperación de FESA

La prueba del 15 de diciembre de 2026 se hizo con PostgreSQL 18 en Docker y datos ficticios. Queda pendiente repetirla en una rama de pruebas de Neon y entregar el acta a Luis.

## Preparar una restauración aislada

1. Identifique el proyecto, la rama y la versión de PostgreSQL. Registre la hora en UTC y la revisión de las migraciones. Use la misma versión de las herramientas de PostgreSQL o una posterior compatible.
2. En Neon, prepare una rama de prueba con una base vacía que tenga un nombre distinto al de origen. Compruebe el proyecto y la rama en la consola antes de continuar. Use conexiones directas con TLS y sin agrupador. Mantenga las credenciales fuera del repositorio y del historial del terminal.
3. Configure dos servicios de cliente de PostgreSQL en el entorno protegido de pruebas, llamados `fesa_origen_pruebas` y `fesa_restauracion`. El primero solo necesita lectura. El segundo debe permitir crear los objetos en la base vacía. Compruebe el destino con estas consultas.

```sh
PGSERVICE=fesa_origen_pruebas psql -X -c 'select current_database(), version()'
PGSERVICE=fesa_restauracion psql -X -c 'select current_database(), version()'
PGSERVICE=fesa_restauracion psql -X -c "select count(*) from pg_tables where schemaname='public'"
```

Si el destino contiene tablas, deténgase y prepare una base vacía. Para comparar cantidades exactas, deje la rama de origen sin escrituras hasta terminar la verificación.

## Copiar y restaurar

Trabaje en un directorio cifrado de acceso restringido. Conserve la suma de control junto al acta.

```sh
set -eu
umask 077
archivo="fesa-$(date -u +%Y%m%dT%H%M%SZ).dump"
PGSERVICE=fesa_origen_pruebas pg_dump -Fc --no-owner --no-acl -f "$archivo"
shasum -a 256 "$archivo"
pg_restore --list "$archivo" >/dev/null
pg_restore --exit-on-error --single-transaction --no-owner --no-acl -d 'service=fesa_restauracion' "$archivo"
```

En caso de error, conserve el diagnóstico sin datos personales. La transacción revierte los cambios. No use opciones de borrado sobre la base original. El respaldo no incluye los archivos del almacenamiento de imágenes ni los permisos de infraestructura. Revise las referencias a las fotos y los permisos antes de habilitar el entorno restaurado.

## Verificar y entregar el acta

Ejecute la consulta en ambos destinos y adjunte los dos resultados. Revise además una referencia, sus líneas y su historial en la aplicación de prueba. Registre cualquier diferencia antes de aprobar la restauración.

```sql
SELECT (SELECT count(*) FROM products) AS productos,
       (SELECT count(*) FROM customers) AS clientes,
       (SELECT count(*) FROM requests) AS solicitudes,
       (SELECT count(*) FROM request_items) AS lineas,
       (SELECT count(*) FROM request_status_history) AS cambios;
```

| Prueba local             | Productos | Clientes | Solicitudes | Líneas | Cambios |
| ------------------------ | --------: | -------: | ----------: | -----: | ------: |
| Origen                   |        26 |        3 |           4 |      6 |       7 |
| Base temporal restaurada |        26 |        3 |           4 |      6 |       7 |

Se restauró el archivo completo con `pg_restore` en una sola transacción. Después de la comparación se retiraron la copia temporal local y la base de ensayo. La comparación de conteos no acredita una restauración en Neon ni la igualdad de cada fila.

Para el acta de Neon, anote fecha, rama de prueba, versión, suma de control, duración, conteos, resultado de consulta en la app y responsable de la validación. Comparta con calidad solo el acta, sin el volcado ni las cadenas de conexión.
