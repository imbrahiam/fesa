# Semana 4 · Base de datos y prototipo navegable

**Cierre:** martes 15 de diciembre de 2026, 23:58 (9 puntos). Entrega un solo integrante (Brahiam).

| Entregable en Moodle                                    | Responsable   | Tarea        | Listo para revisión |
| ------------------------------------------------------- | ------------- | ------------ | ------------------- |
| 1. `Ficha_BD_Prototipo_Semana_4.docx`, firmada          | Luis          | LU-04        | 13 dic              |
| 2. Diagrama entidad-relación (imagen o PDF)             | Oliver        | OL-02        | 10 dic              |
| 3. Script de la base de datos (≥ 3 registros por tabla) | Oliver        | OL-04        | 12 dic              |
| 4. Prototipo navegable (APK o enlace al proyecto)       | Brahiam, Luis | BR-01, LU-03 | 14 dic              |
| 5. Enlace al repositorio con los commits de la semana   | Brahiam       | BR-02        | 15 dic              |

Las tareas completas están en [`../tareas.md`](../tareas.md). Abajo está el contenido de cada sección
de la ficha, en el orden que pide el enunciado. Las tablas `customers`, `requests`, `request_items`,
`request_status_history` y `push_tokens` son el modelo propuesto: Oliver lo valida, lo ajusta con las
reglas de Enderson (EN-02, `docs/reglas-de-negocio.md`) y lo crea en `src/server/db/schema.ts`. Si
cambia algo al implementarlo, se corrige también aquí. Los espacios `____` se llenan al terminar.

---

## 1. Mapeo de historias de usuario a entidades

| Historia | Qué necesita guardar                                          | Entidades                                        |
| -------- | ------------------------------------------------------------- | ------------------------------------------------ |
| HU-01    | Usuario, contraseña cifrada y sesión abierta                  | users, accounts, sessions                        |
| HU-02    | Crear el usuario y su contraseña; verificar el correo         | users, accounts, verifications                   |
| HU-03    | Rol de cada usuario                                           | users (role)                                     |
| HU-04    | Productos con nombre, código y categoría                      | products, categories                             |
| HU-05    | Foto, descripción, disponibilidad y precio de referencia      | products                                         |
| HU-06    | Solicitud con tipo, comentario y varias líneas con cantidades | requests, request_items, products                |
| HU-07    | Referencia única por solicitud                                | requests (reference)                             |
| HU-08    | Solicitudes de la empresa del cliente con su estado           | requests, customers, users                       |
| HU-09    | Cada cambio de estado con quién y cuándo                      | request_status_history, users                    |
| HU-10    | Dispositivos del usuario a los que se envía el aviso          | push_tokens, users                               |
| HU-11    | Solicitudes pendientes buscables por referencia o cliente     | requests, customers                              |
| HU-12    | Nuevo estado y observación                                    | requests (status), request_status_history (note) |
| HU-13    | Alta, edición y baja lógica de productos                      | products (active), categories                    |
| HU-14    | Empresas cliente y sus usuarios                               | customers, users (customer_id)                   |
| HU-15    | Conteo por estado y por fecha                                 | requests (status, created_at)                    |

## 2. Diagrama entidad-relación

El diagrama se entrega aparte como `EquipoA_DiagramaER.png` o PDF (dbdiagram.io, Draw.io o a mano). Debe
mostrar las 11 tablas, sus atributos principales (PK, FK y los de negocio) y la cardinalidad de cada
relación:

| Relación                                    | Cardinalidad | Lectura                                                        |
| ------------------------------------------- | ------------ | -------------------------------------------------------------- |
| categories → products                       | 1 : N        | Una categoría agrupa muchos productos; un producto, una sola   |
| customers → users                           | 1 : N        | Una empresa tiene muchos usuarios; el personal de FESA ninguna |
| customers → requests                        | 1 : N        | Una empresa hace muchas solicitudes                            |
| users → requests (created_by)               | 1 : N        | Un usuario crea muchas solicitudes                             |
| requests → request_items                    | 1 : N        | Una solicitud tiene una o más líneas                           |
| products → request_items                    | 1 : N        | Un producto aparece en muchas líneas                           |
| requests → request_status_history           | 1 : N        | Una solicitud tiene muchos cambios de estado                   |
| users → request_status_history (changed_by) | 1 : N        | Un usuario registra muchos cambios                             |
| users → push_tokens                         | 1 : N        | Un usuario puede tener varios teléfonos                        |
| users → sessions                            | 1 : N        | Un usuario puede tener varias sesiones abiertas                |
| users → accounts                            | 1 : N        | Un usuario tiene una forma de ingreso por proveedor            |

`verifications` no tiene relaciones: guarda códigos temporales por correo.

Para dibujarlo en [dbdiagram.io](https://dbdiagram.io/d): pegar [`diagrama-er.dbml`](diagrama-er.dbml)
(11 tablas, enums, relaciones y grupos por color) y exportar como PNG o PDF. Vista rápida en GitHub:

```mermaid
erDiagram
  categories ||--o{ products : agrupa
  customers ||--o{ users : emplea
  customers ||--o{ requests : hace
  users ||--o{ requests : crea
  requests ||--|{ request_items : contiene
  products ||--o{ request_items : aparece_en
  requests ||--o{ request_status_history : registra
  users ||--o{ request_status_history : cambia
  users ||--o{ push_tokens : recibe
  users ||--o{ sessions : abre
  users ||--o{ accounts : ingresa_con
```

## 3. Diccionario de datos

Todas las tablas usan PostgreSQL. `created_at` y `updated_at` son `timestamptz` con valor por defecto
`now()`. PK = clave primaria, FK = clave foránea, UQ = único.

**categories**: categorías del catálogo.

| Columna | Tipo         | Nulo | Clave | Restricción / valor por defecto | Descripción                    |
| ------- | ------------ | ---- | ----- | ------------------------------- | ------------------------------ |
| id      | integer      | No   | PK    | identidad generada              | Identificador                  |
| slug    | varchar(60)  | No   | UQ    |                                 | Nombre corto para la URL       |
| name    | varchar(100) | No   |       |                                 | Nombre visible de la categoría |

**products**: productos del catálogo.

| Columna         | Tipo          | Nulo | Clave | Restricción / valor por defecto                   | Descripción                               |
| --------------- | ------------- | ---- | ----- | ------------------------------------------------- | ----------------------------------------- |
| id              | integer       | No   | PK    | identidad generada                                | Identificador                             |
| sku             | varchar(40)   | No   | UQ    |                                                   | Código del producto                       |
| name            | varchar(150)  | No   |       | índice                                            | Nombre                                    |
| description     | text          | No   |       | `''`                                              | Descripción                               |
| category_id     | integer       | No   | FK    | → categories.id; índice                           | Categoría                                 |
| reference_price | numeric(12,2) | No   |       | `>= 0`                                            | Precio de referencia (lo confirma ventas) |
| image_key       | text          | Sí   |       |                                                   | Ruta de la foto en el almacenamiento      |
| availability    | enum          | No   |       | `available`, `limited`, `on_request`; `available` | Disponibilidad                            |
| active          | boolean       | No   |       | `true`                                            | Falso = desactivado (no se borra)         |
| created_at      | timestamptz   | No   |       | `now()`                                           | Fecha de alta                             |
| updated_at      | timestamptz   | No   |       | `now()`, se actualiza al editar                   | Última modificación                       |

**customers** (nueva): empresas cliente de FESA.

| Columna       | Tipo         | Nulo | Clave | Restricción / valor por defecto  | Descripción                   |
| ------------- | ------------ | ---- | ----- | -------------------------------- | ----------------------------- |
| id            | integer      | No   | PK    | identidad generada               | Identificador                 |
| business_name | varchar(150) | No   |       |                                  | Razón social                  |
| tax_id        | varchar(11)  | No   | UQ    | solo dígitos (RNC 9 o cédula 11) | RNC de la empresa             |
| phone         | varchar(20)  | Sí   |       |                                  | Teléfono de contacto          |
| address       | text         | Sí   |       |                                  | Dirección de entrega          |
| city          | varchar(80)  | Sí   |       |                                  | Ciudad o provincia            |
| active        | boolean      | No   |       | `true`                           | Falso = ya no puede solicitar |
| created_at    | timestamptz  | No   |       | `now()`                          | Fecha de registro             |

**users**: personas que ingresan (clientes y personal de FESA). Forma definida por Better Auth.

| Columna        | Tipo         | Nulo | Clave | Restricción / valor por defecto          | Descripción                                |
| -------------- | ------------ | ---- | ----- | ---------------------------------------- | ------------------------------------------ |
| id             | text         | No   | PK    | generado por Better Auth                 | Identificador                              |
| name           | varchar(120) | No   |       |                                          | Nombre completo                            |
| email          | varchar(254) | No   | UQ    |                                          | Correo para ingresar                       |
| email_verified | boolean      | No   |       | `false`                                  | Correo verificado                          |
| image          | text         | Sí   |       |                                          | Foto de perfil                             |
| role           | enum         | No   |       | `customer`, `sales`, `admin`; `customer` | Rol que define los módulos                 |
| customer_id    | integer      | Sí   | FK    | → customers.id (nueva)                   | Empresa del cliente; nulo para el personal |
| created_at     | timestamptz  | No   |       | `now()`                                  | Fecha de alta                              |
| updated_at     | timestamptz  | No   |       | `now()`, se actualiza al editar          | Última modificación                        |

**sessions**: sesiones abiertas (web y teléfono).

| Columna    | Tipo        | Nulo | Clave | Restricción / valor por defecto     | Descripción             |
| ---------- | ----------- | ---- | ----- | ----------------------------------- | ----------------------- |
| id         | text        | No   | PK    |                                     | Identificador           |
| user_id    | text        | No   | FK    | → users.id, se borra con el usuario | Dueño de la sesión      |
| token      | text        | No   | UQ    |                                     | Token de la sesión      |
| expires_at | timestamptz | No   |       |                                     | Vencimiento             |
| ip_address | text        | Sí   |       |                                     | IP desde donde se abrió |
| user_agent | text        | Sí   |       |                                     | Navegador o app         |
| created_at | timestamptz | No   |       | `now()`                             | Inicio                  |
| updated_at | timestamptz | No   |       | `now()`                             | Última renovación       |

**accounts**: formas de ingreso de cada usuario (con contraseña, `provider_id = credential`).

| Columna                  | Tipo        | Nulo | Clave | Restricción / valor por defecto     | Descripción                         |
| ------------------------ | ----------- | ---- | ----- | ----------------------------------- | ----------------------------------- |
| id                       | text        | No   | PK    |                                     | Identificador                       |
| user_id                  | text        | No   | FK    | → users.id, se borra con el usuario | Usuario                             |
| account_id               | text        | No   | UQ\*  | \*único junto con provider_id       | Identificador en el proveedor       |
| provider_id              | text        | No   | UQ\*  |                                     | Proveedor (`credential`)            |
| password                 | text        | Sí   |       | cifrada, nunca en texto plano       | Contraseña cifrada                  |
| access_token             | text        | Sí   |       |                                     | Token de un proveedor externo       |
| refresh_token            | text        | Sí   |       |                                     | Token de renovación                 |
| id_token                 | text        | Sí   |       |                                     | Token de identidad                  |
| access_token_expires_at  | timestamptz | Sí   |       |                                     | Vencimiento del token de acceso     |
| refresh_token_expires_at | timestamptz | Sí   |       |                                     | Vencimiento del token de renovación |
| scope                    | text        | Sí   |       |                                     | Permisos concedidos                 |
| created_at               | timestamptz | No   |       | `now()`                             | Alta                                |
| updated_at               | timestamptz | No   |       | `now()`                             | Última modificación                 |

**verifications**: códigos temporales (verificar correo, recuperar contraseña).

| Columna    | Tipo        | Nulo | Clave | Restricción / valor por defecto | Descripción             |
| ---------- | ----------- | ---- | ----- | ------------------------------- | ----------------------- |
| id         | text        | No   | PK    |                                 | Identificador           |
| identifier | text        | No   |       | índice                          | Correo al que pertenece |
| value      | text        | No   |       |                                 | Código                  |
| expires_at | timestamptz | No   |       |                                 | Vencimiento             |
| created_at | timestamptz | No   |       | `now()`                         | Alta                    |
| updated_at | timestamptz | No   |       | `now()`                         | Última modificación     |

**requests** (nueva): solicitudes de cotización o pedido.

| Columna     | Tipo        | Nulo | Clave | Restricción / valor por defecto             | Descripción                  |
| ----------- | ----------- | ---- | ----- | ------------------------------------------- | ---------------------------- |
| id          | integer     | No   | PK    | identidad generada                          | Identificador                |
| reference   | varchar(20) | No   | UQ    | formato de EN-02, p. ej. `COT-2026-0001`    | Referencia que ve el cliente |
| customer_id | integer     | No   | FK    | → customers.id; índice                      | Empresa que solicita         |
| created_by  | text        | No   | FK    | → users.id                                  | Usuario que la envió         |
| type        | enum        | No   |       | `quote`, `order`                            | Cotización o pedido          |
| status      | enum        | No   |       | estados de EN-02; inicial `pending`; índice | Estado actual                |
| comment     | text        | Sí   |       | máximo 500 caracteres                       | Comentario del cliente       |
| created_at  | timestamptz | No   |       | `now()`                                     | Fecha de envío               |
| updated_at  | timestamptz | No   |       | `now()`, se actualiza al cambiar            | Último cambio                |

**request_items** (nueva): líneas de producto de cada solicitud.

| Columna         | Tipo          | Nulo | Clave | Restricción / valor por defecto           | Descripción                                  |
| --------------- | ------------- | ---- | ----- | ----------------------------------------- | -------------------------------------------- |
| id              | integer       | No   | PK    | identidad generada                        | Identificador                                |
| request_id      | integer       | No   | FK    | → requests.id, se borra con la solicitud  | Solicitud                                    |
| product_id      | integer       | No   | FK    | → products.id; único junto con request_id | Producto                                     |
| product_name    | varchar(150)  | No   |       |                                           | Nombre del producto al momento de solicitar  |
| reference_price | numeric(12,2) | No   |       | `>= 0`                                    | Precio de referencia al momento de solicitar |
| quantity        | integer       | No   |       | `> 0` y `<= 100000`                       | Cantidad pedida                              |

**request_status_history** (nueva): cada cambio de estado. Solo se insertan filas, nunca se editan.

| Columna     | Tipo        | Nulo | Clave | Restricción / valor por defecto | Descripción           |
| ----------- | ----------- | ---- | ----- | ------------------------------- | --------------------- |
| id          | integer     | No   | PK    | identidad generada              | Identificador         |
| request_id  | integer     | No   | FK    | → requests.id; índice           | Solicitud             |
| from_status | enum        | Sí   |       | nulo en el registro inicial     | Estado anterior       |
| to_status   | enum        | No   |       |                                 | Estado nuevo          |
| changed_by  | text        | No   | FK    | → users.id                      | Quién hizo el cambio  |
| note        | text        | Sí   |       | máximo 500 caracteres           | Observación de ventas |
| created_at  | timestamptz | No   |       | `now()`                         | Cuándo se hizo        |

**push_tokens** (nueva): teléfonos a los que se envían avisos.

| Columna    | Tipo        | Nulo | Clave | Restricción / valor por defecto     | Descripción             |
| ---------- | ----------- | ---- | ----- | ----------------------------------- | ----------------------- |
| id         | integer     | No   | PK    | identidad generada                  | Identificador           |
| user_id    | text        | No   | FK    | → users.id, se borra con el usuario | Dueño del teléfono      |
| token      | text        | No   | UQ    |                                     | Token de avisos de Expo |
| platform   | enum        | No   |       | `android`, `ios`                    | Sistema del teléfono    |
| created_at | timestamptz | No   |       | `now()`                             | Registro                |

## 4. Verificación de normalización

| Forma | Regla                                                         | Cómo la cumple el modelo                                                                                                                          |
| ----- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1FN   | Valores atómicos, sin listas ni grupos repetidos en una celda | Cada producto de una solicitud es una fila de `request_items`, no una lista dentro de `requests`.                                                 |
| 2FN   | Cada atributo depende de toda la clave                        | Todas las tablas tienen clave simple (`id`); en `request_items` la cantidad depende de la línea completa.                                         |
| 3FN   | Sin dependencias transitivas entre atributos no clave         | Los datos de la empresa viven en `customers` y no se repiten en cada solicitud; el nombre de la categoría vive en `categories`, no en `products`. |

**Excepción a propósito:** `request_items` guarda `product_name` y `reference_price`. No es redundancia:
es el valor histórico del momento de la solicitud. Si el catálogo cambia después, la solicitud no se
reescribe.

## 5. Script de creación de la base de datos

- **Cómo se crea:** el esquema está en `src/server/db/schema.ts`; `pnpm db:generate` escribe el SQL
  en `drizzle/` y `pnpm db:migrate` lo aplica. `pnpm db:seed` carga los datos de prueba.
- **Qué se entrega:** los archivos `.sql` de `drizzle/` (o la salida de
  `docker compose exec db pg_dump -U fesa --schema-only fesa`) y una captura de `pnpm db:migrate` y
  `pnpm db:seed` sin errores.
- **Datos de prueba:** al menos 3 filas en cada una de las 11 tablas. Mostrarlo con una consulta como
  `SELECT 'requests', count(*) FROM requests UNION ALL ...`. `sessions` se llena al iniciar sesión con
  los tres usuarios de prueba; `verifications` y `push_tokens` las carga el seed.
- **En la ficha:** pegar un fragmento del SQL (una tabla con sus restricciones) y la captura.

## 6. Inventario de pantallas

| Pantalla               | Canal | Historias    | Entidades que muestra o modifica                | Estado       |
| ---------------------- | ----- | ------------ | ----------------------------------------------- | ------------ |
| Catálogo               | App   | HU-04        | products, categories                            | Implementada |
| Detalle de producto    | App   | HU-05        | products, categories                            | Implementada |
| Inicio de sesión       | App   | HU-01        | users, accounts, sessions                       | Implementada |
| Nueva solicitud        | App   | HU-06, HU-07 | requests, request_items                         | Implementada |
| Mis solicitudes        | App   | HU-08        | requests                                        | Implementada |
| Cuenta                 | App   | HU-01, HU-14 | users (y customers cuando exista)               | Implementada |
| Foto ampliada          | App   | HU-05        | products                                        | Implementada |
| Detalle de solicitud   | App   | HU-09        | requests, request_items, request_status_history | Sprint 2     |
| Crear cuenta           | App   | HU-02        | users, accounts, verifications                  | Sprint 3     |
| Solicitudes pendientes | Web   | HU-11, HU-12 | requests, customers, request_status_history     | Sprint 2     |
| Productos              | Web   | HU-13        | products, categories                            | Sprint 3     |
| Clientes y usuarios    | Web   | HU-03, HU-14 | customers, users                                | Sprint 3     |
| Reportes               | Web   | HU-15        | requests                                        | Sprint 4     |

## 7. Mapa de navegación

Nada es público: sin sesión la única pantalla es el inicio de sesión, sin barra de pestañas. Al
ingresar aparece la barra con tres pestañas: **Catálogo · Solicitudes · Cuenta**.

```mermaid
flowchart LR
  login["<b>Inicio de sesión</b><br/><small>/sign-in</small>"]

  subgraph tabs["Barra de pestañas (solo con sesión)"]
    direction TB
    cat["<b>Catálogo</b><br/><small>/ · pestaña</small>"]
    mine["<b>Mis solicitudes</b><br/><small>/requests · pestaña</small>"]
    acct["<b>Cuenta</b><br/><small>/account · pestaña</small>"]
  end

  prod["<b>Detalle de producto</b><br/><small>/product/[productId]</small>"]
  photo["<b>Foto ampliada</b><br/><small>/photo/[productId]</small>"]
  newreq["<b>Nueva solicitud</b><br/><small>/requests/new · formulario</small>"]
  ok["<b>Confirmación</b><br/><small>referencia, fecha y estado</small>"]
  det["<b>Detalle de solicitud</b><br/><small>historial · Sprint 2</small>"]

  login -- "Ingresar" --> cat
  cat --> prod
  prod -- "Tocar la foto" --> photo
  prod -- "Solicitar" --> newreq
  newreq -- "Enviar" --> ok
  ok -- "Ver mis solicitudes" --> mine
  mine -.-> det
  acct -- "Cerrar sesión" --> login

  classDef start fill:#1B3A5C,stroke:#1B3A5C,color:#FFFFFF
  classDef action fill:#FBEFF1,stroke:#A03844,color:#7A2431
  classDef future fill:#FFFFFF,stroke:#8FA3B8,color:#5B6B7C,stroke-dasharray:5 4
  class login start
  class newreq,ok action
  class det future
```

La fuente con el estilo de exportación está en [`mapa-navegacion.mmd`](mapa-navegacion.mmd); para la imagen de la
ficha: `npx @mermaid-js/mermaid-cli@12.2.0 -i docs/entregas/mapa-navegacion.mmd -o mapa.png -s 3 -b white`.
Las rutas reales están en `mobile/src/app/`.

## 8. Descripción de las pantallas implementadas

| Pantalla            | Ruta                   | Qué hace                                                                                                                                                        |
| ------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio de sesión    | `/sign-in`             | Primera pantalla sin sesión. **Formulario** de correo y contraseña (con mostrar u ocultar) con validación y mensaje de error; guarda la sesión de forma segura. |
| Catálogo            | `/` (pestaña)          | Lista los productos con foto, código, precio y disponibilidad; busca mientras se escribe y filtra por categoría con un menú nativo; carga más al bajar.         |
| Detalle de producto | `/product/[productId]` | Foto, nombre y datos con etiqueta (precio de referencia, disponibilidad, código, categoría), descripción y botón para solicitar.                                |
| Foto ampliada       | `/photo/[productId]`   | La foto del producto a pantalla completa, con zoom por pellizco y doble toque.                                                                                  |
| Nueva solicitud     | `/requests/new`        | **Formulario**: tipo (cotización o pedido), producto, cantidad y comentario, con validación; muestra la referencia al enviar.                                   |
| Mis solicitudes     | `/requests` (pestaña)  | Lista de solicitudes del cliente; si no hay, invita a ir al catálogo.                                                                                           |
| Cuenta              | `/account` (pestaña)   | Avatar con iniciales, nombre, correo y rol del usuario; cerrar sesión.                                                                                          |

Las siete funcionan en modo claro y oscuro. Para la ficha: una captura de cada una (Expo Go o el APK).
El envío de la solicitud y la lista se conectan a la base cuando Enderson publique la API (Sprint 1).

## 9. Componentes reutilizables

| Componente         | Ubicación                                   | Uso                                                     |
| ------------------ | ------------------------------------------- | ------------------------------------------------------- |
| `Text`             | `mobile/src/components/ui`                  | Textos con la escala tipográfica y los colores del tema |
| `Button`           | `mobile/src/components/ui`                  | Acción principal y secundaria, con estado de envío      |
| `IconButton`       | `mobile/src/components/ui`                  | Acción con solo un icono (mostrar contraseña, sumar)    |
| `TextField`        | `mobile/src/components/ui`                  | Campo con etiqueta, ayuda y mensaje de error            |
| `SearchField`      | `mobile/src/components/ui`                  | Búsqueda con icono y botón para borrar                  |
| `FilterMenu`       | `mobile/src/components/ui`                  | Filtro como icono que abre el menú desplegable nativo   |
| `SegmentedControl` | `mobile/src/components/ui`                  | Elegir entre pocas opciones (cotización o pedido)       |
| `InfoList`         | `mobile/src/components/ui`                  | Datos como etiqueta y valor (detalle, cuenta)           |
| `Icon`, `IconTile` | `mobile/src/components/ui`                  | Iconos del sistema en trazo fino; icono sobre su fondo  |
| `ScreenTitle`      | `mobile/src/components/ui`                  | Título pequeño y centrado de cada pestaña               |
| `BottomBar`        | `mobile/src/components/ui`                  | Acción principal fija abajo, al alcance del pulgar      |
| `StateView`        | `mobile/src/components/ui`                  | Estados de cargando, vacío y error                      |
| `ProductRow`       | `mobile/src/features/catalog/presentation`  | Fila de producto en el catálogo                         |
| `ProductImage`     | `mobile/src/features/catalog/presentation`  | Foto del producto que se funde con el tema              |
| `QuantityField`    | `mobile/src/features/requests/presentation` | Cantidad con botones de restar y sumar                  |

Los colores, espacios y tamaños vienen de un solo archivo de tema (`mobile/src/core/theme.ts`).

## 10. Validación cruzada entre la base de datos y el prototipo

| Comprobación                                        | Resultado                                                                                                                                               |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cada pantalla usa solo tablas que existen en el ER  | Sí: ver la columna "Entidades" del inventario (sección 6).                                                                                              |
| Cada tabla del ER tiene una pantalla o proceso      | Sí. `verifications` la usa el registro (HU-02) y la recuperación de contraseña; `push_tokens`, el aviso de HU-10 al iniciar sesión en el teléfono.      |
| Cada campo de los formularios tiene una columna     | Inicio de sesión → users.email, accounts.password. Nueva solicitud → requests.type, request_items.product_id, request_items.quantity, requests.comment. |
| Las validaciones del formulario coinciden con la BD | Cantidad entera > 0 y ≤ 100 000 (`quantity`); comentario ≤ 500 caracteres (`comment`).                                                                  |
| Diferencias encontradas                             | ____ (anotar las que aparezcan al implementar; si no hay, "Ninguna").                                                                                   |

## 11. Lista de verificación y firmas

- [ ] Mapeo de historias a entidades completo.
- [ ] Diagrama ER con entidades, atributos principales y cardinalidad (imagen o PDF aparte).
- [ ] Diccionario de datos con todas las columnas del script.
- [ ] Normalización verificada (1FN, 2FN, 3FN).
- [ ] Script ejecutado sin errores, con al menos 3 registros por tabla (captura).
- [ ] Inventario de pantallas y mapa de navegación.
- [ ] Al menos 3 pantallas con navegación real y un formulario; el proyecto compila y corre.
- [ ] Capturas de las pantallas implementadas y tabla de componentes reutilizables.
- [ ] Validación cruzada sin diferencias pendientes.
- [ ] Enlace al repositorio con los commits de la semana.
- [ ] Ficha firmada por los 4 integrantes.

| Integrante                     | Firma | Fecha |
| ------------------------------ | ----- | ----- |
| Brahiam Isaí Montero Santillán |       |       |
| Enderson Estrella              |       |       |
| Oliver Leo                     |       |       |
| Luis Margarin                  |       |       |
