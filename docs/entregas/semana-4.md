# Semana 4 · Base de datos y prototipo navegable

**Cierre:** martes 15 de diciembre de 2026, 23:58 (9 puntos). Entrega un solo integrante (Brahiam).

| Entregable en Moodle                                    | Responsable   | Tarea        | Listo para revisión |
| ------------------------------------------------------- | ------------- | ------------ | ------------------- |
| 1. `Ficha_BD_Prototipo_Semana_4.docx`, firmada          | Luis          | LU-04        | 13 dic              |
| 2. Diagrama entidad-relación (imagen o PDF)             | Oliver        | OL-02        | 10 dic              |
| 3. Script de la base de datos (≥ 3 registros por tabla) | Oliver        | OL-04        | 12 dic              |
| 4. Prototipo navegable (APK o enlace al proyecto)       | Brahiam, Luis | BR-01, LU-03 | 14 dic              |
| 5. Enlace al repositorio con los commits de la semana   | Brahiam       | BR-02        | 15 dic              |

Las tareas completas están en [`../tareas.md`](../tareas.md).

## Base de datos (Oliver)

Ya existen en `src/server/db/schema.ts`: `categories`, `products`, `users`, `sessions`, `accounts` y
`verifications`. Falta lo que piden las historias de solicitudes, clientes y avisos. Modelo propuesto
para partir (Oliver lo valida y lo ajusta con las reglas de EN-02):

| Tabla                    | Atributos principales                                                                                                           | Historias           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `customers`              | id, business_name, tax_id (RNC, único), phone, address, city, active, created_at                                                | HU-14               |
| `users` (cambio)         | customer_id → customers, nulo para personal de FESA                                                                             | HU-01, HU-08        |
| `requests`               | id, reference (única), customer_id → customers, created_by → users, type (quote/order), status, comment, created_at, updated_at | HU-06, HU-07, HU-08 |
| `request_items`          | id, request_id → requests, product_id → products, product_name, reference_price, quantity (> 0); único (request_id, product_id) | HU-06               |
| `request_status_history` | id, request_id → requests, from_status, to_status, changed_by → users, note, created_at (solo inserción)                        | HU-09, HU-12        |
| `push_tokens`            | id, user_id → users, token (único), platform, created_at                                                                        | HU-10               |

**Relaciones:** un cliente tiene muchos usuarios y muchas solicitudes; una solicitud tiene muchas
líneas y muchos cambios de estado; un producto aparece en muchas líneas; una categoría tiene muchos
productos; un usuario tiene muchos tokens de aviso.

**Normalización (para la ficha):** 1FN: cada línea de producto es una fila de `request_items`, no
una lista dentro de `requests`. 2FN: los datos del cliente viven en `customers` y no se repiten en
cada solicitud. 3FN: el nombre de la categoría vive en `categories`, no en `products`. Se guarda a
propósito el nombre y precio del producto en `request_items`: es el valor histórico del momento de la
solicitud, no una copia redundante (si el catálogo cambia, la solicitud no se reescribe).

**Script:** la migración que genera `pnpm db:generate` en `drizzle/` es el script de creación. Para
Moodle se entregan esos `.sql` (o la salida de `docker compose exec db pg_dump -U fesa --schema-only fesa`)
y una captura de `pnpm db:migrate` y `pnpm db:seed` sin errores. El seed debe dejar al menos 3 filas
en **cada** tabla, incluidas `sessions` y `verifications` (o explicar en la ficha que las administra
Better Auth y mostrar las 3 filas tras iniciar sesión con los tres usuarios de prueba).

## Prototipo (Brahiam)

Ya funciona en `mobile/` con navegación real (Expo Router):

| Pantalla            | Ruta                   | Tipo               | Tablas que usa                   |
| ------------------- | ---------------------- | ------------------ | -------------------------------- |
| Catálogo            | `/` (pestaña)          | Lista con búsqueda | products, categories             |
| Detalle de producto | `/product/[productId]` | Detalle            | products, categories             |
| Inicio de sesión    | `/sign-in`             | **Formulario**     | users, accounts, sessions        |
| Nueva solicitud     | `/requests/new`        | **Formulario**     | requests, request_items          |
| Mis solicitudes     | `/requests` (pestaña)  | Lista              | requests, request_status_history |
| Cuenta              | `/account` (pestaña)   | Perfil             | users, customers                 |

**Mapa de navegación:** Pestañas (Catálogo · Solicitudes · Cuenta) → Catálogo → Detalle → (sin
sesión) Inicio de sesión → Detalle → Nueva solicitud → Confirmación → Mis solicitudes.

**Componentes reutilizables** (`mobile/src/components/ui`): `Text`, `Button` (con estado de envío),
`TextField` (etiqueta, ayuda y error), `Chip` (filtros y opciones), `StateView` (cargando, vacío y
error). Por módulo: `ProductRow`, `SignInPrompt`.

**Cómo verlo:** ver "Empezar" en el [`README`](../../README.md). Para Moodle: APK de LU-03 o el enlace
al repositorio con esas instrucciones.

## Validación cruzada (Luis, con Oliver y Brahiam)

Recorrer la tabla de pantallas: cada tabla que una pantalla usa debe existir en el diagrama ER, y
cada tabla del ER debe tener al menos una pantalla o proceso que la use (`push_tokens` la usa el
aviso de HU-10, `verifications` la usa Better Auth). Anotar cualquier diferencia en la ficha.
