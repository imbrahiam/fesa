# Especificación técnica

Lo que una tarea necesita saber para construirse sin adivinar: permisos, estados, contratos de la
API, nombres de archivos y funciones, y cómo se prueba. Cada tarjeta de [`tareas.md`](tareas.md)
apunta a las secciones de aquí que le tocan. Las historias están en [`backlog.md`](backlog.md) y el
modelo de datos completo (11 tablas, diccionario y normalización) en
[`entregas/semana-4.md`](entregas/semana-4.md).

**Regla para agentes:** si una tarjeta y este archivo no alcanzan para decidir algo (un nombre, un
estado, un mensaje de error, un permiso), no lo inventes. Detente y pregunta a la persona, o anota
la duda en el PR. Si el código real contradice este archivo, gana el código y se corrige este
archivo en el mismo PR (o se avisa al líder si es otra capa).

---

## 1. Roles y permisos

Tres roles (`users.role`): `customer`, `sales`, `admin`. El rol y el cliente salen siempre de la
sesión, nunca de la entrada.

| Acción                                              | customer                          | sales | admin |
| --------------------------------------------------- | --------------------------------- | ----- | ----- |
| Ver catálogo y detalle de producto                  | sí (también sin sesión en la web) | sí    | sí    |
| Crear solicitud                                     | sí, si tiene `customer_id`        | no    | no    |
| Ver solicitudes y su historial                      | solo las de su empresa            | todas | todas |
| Cambiar estado de una solicitud                     | solo cancelar, desde `pending`    | sí    | sí    |
| Registrar su teléfono para avisos                   | sí                                | sí    | sí    |
| Ver productos y clientes en el panel                | no                                | sí    | sí    |
| Crear, editar o desactivar productos y clientes     | no                                | no    | sí    |
| Cambiar el rol de un usuario o vincularlo a cliente | no                                | no    | sí    |
| Ver reportes                                        | no                                | no    | sí    |

Consecuencias en el código:

- `src/features/dashboard/navigation.ts`: `reports` pasa de `staff` a `['admin']` (BR-08). `products`
  y `customers` siguen en `staff` (ventas consulta); los botones de crear, editar y desactivar solo se
  muestran a `admin`, y el servidor lo exige con `withRole('admin')`.
- Una solicitud de otra empresa responde **404**, no 403: no se confirma que existe.

## 2. Estados de una solicitud y transiciones

**Fuente oficial:** `docs/reglas-de-negocio.md` (tarea EN-02). Mientras no exista, esta es la
propuesta de partida; EN-02 la confirma o la corrige, y quien implemente antes de EN-02 lo dice en
su PR.

Enum `request_status` (en este orden):

| Valor        | Texto para el usuario (`messages/es.json`, clave `request_status_<valor>`) | Final |
| ------------ | -------------------------------------------------------------------------- | ----- |
| `pending`    | Pendiente de revisión                                                      | no    |
| `in_review`  | En revisión                                                                | no    |
| `quoted`     | Cotizada                                                                   | no    |
| `confirmed`  | Confirmada                                                                 | no    |
| `dispatched` | Despachada                                                                 | no    |
| `delivered`  | Entregada                                                                  | sí    |
| `cancelled`  | Cancelada                                                                  | sí    |

Transiciones permitidas (cualquier otra se rechaza):

| Desde        | Hacia        | Quién                          | Condición                       |
| ------------ | ------------ | ------------------------------ | ------------------------------- |
| `pending`    | `in_review`  | sales, admin                   |                                 |
| `pending`    | `cancelled`  | customer (dueño), sales, admin |                                 |
| `in_review`  | `quoted`     | sales, admin                   | solo `type = 'quote'`           |
| `in_review`  | `confirmed`  | sales, admin                   | solo `type = 'order'`           |
| `quoted`     | `confirmed`  | sales, admin                   | el cliente aceptó la cotización |
| `confirmed`  | `dispatched` | sales, admin                   |                                 |
| `dispatched` | `delivered`  | sales, admin                   |                                 |
| no final     | `cancelled`  | sales, admin                   |                                 |

- La observación (`note`) es **obligatoria** cuando el cambio lo hace `sales` o `admin` (1 a 500
  caracteres) y opcional cuando el cliente cancela.
- Al crear la solicitud se inserta el primer registro de historial: `from_status = null`,
  `to_status = 'pending'`, `changed_by` = el cliente.
- Cambiar el estado y escribir el historial ocurren en **una sola transacción**. El historial solo
  recibe `INSERT`.
- La regla vive en una función pura, `canTransition(from, to, role, type)`, en
  `src/features/requests/request-status.ts` (contrato compartido, dueño Enderson), con pruebas de
  cada fila de la tabla y de al menos tres transiciones prohibidas. La app y el panel la usan para
  mostrar solo los botones válidos; el servidor la usa para rechazar.

## 3. Referencia de la solicitud

- Formato: `COT-AAAA-NNNN` para cotizaciones y `PED-AAAA-NNNN` para pedidos. `AAAA` es el año de
  creación en la zona `America/Santo_Domingo`; `NNNN` es secuencial por tipo y año, con relleno de
  ceros a 4 dígitos (pasado 9999 crece a 5). Reinicia cada año.
- Se genera en el servidor dentro de la transacción que crea la solicitud: tomar
  `pg_advisory_xact_lock(hashtext('<tipo>-<año>'))`, leer el mayor número de ese tipo y año, sumar
  uno. La restricción `UNIQUE (reference)` es la red de seguridad; si salta, reintentar una vez.
- Función pura de formato `formatReference(type, year, sequence)` con pruebas, en
  `src/features/requests/request-reference.ts`.

## 4. Contratos de la API para la app (`/api/v1`)

Todas las rutas están en `src/routes/api/v1/` (dueño Enderson) y siguen la forma de
`src/routes/api/v1/products.ts`. Los esquemas Zod viven en `src/features/<módulo>/<módulo>.schema.ts`
y la app los importa como `@contracts/<módulo>/<módulo>.schema`. Respuestas en JSON; las fechas, en
ISO 8601 con zona.

**Sesión en rutas API.** Ayudante `requireApiUser(request, ...roles)` en
`src/server/auth/api-session.ts` (EN-04): lee la sesión con
`auth.api.getSession({ headers: request.headers })`, valida con `sessionUserSchema` y devuelve el
usuario, o lanza una `Response` 401 sin sesión y 403 si el rol no está permitido. Toda ruta privada
lo usa.

**Errores.** Cuerpo `{ "error": "<código>" }` con estos códigos y estados, sin texto interno ni SQL:

| Estado | Código                | Cuándo                                            |
| ------ | --------------------- | ------------------------------------------------- |
| 400    | `invalid_input`       | La entrada no cumple el esquema Zod               |
| 401    | `unauthenticated`     | Sin sesión                                        |
| 403    | `forbidden`           | Rol no permitido, o cliente sin `customer_id`     |
| 404    | `not_found`           | No existe, está inactivo o es de otra empresa     |
| 409    | `invalid_transition`  | El cambio de estado no está permitido (sección 2) |
| 422    | `product_unavailable` | Una línea pide un producto inexistente o inactivo |

| Método y ruta                      | Tarjeta | Quién      | Entrada                           | Respuesta                               |
| ---------------------------------- | ------- | ---------- | --------------------------------- | --------------------------------------- |
| `GET /api/v1/products`             | hecha   | público    | `catalogSearchSchema` (query)     | `productPageSchema`                     |
| `GET /api/v1/products/:id`         | EN-03   | público    | `id` entero positivo              | `productSummarySchema`; 404 si inactivo |
| `POST /api/v1/requests`            | EN-04   | customer   | `createRequestSchema`             | 201 `createdRequestSchema`              |
| `GET /api/v1/requests`             | EN-05   | customer   | `requestListSearchSchema` (query) | `requestPageSchema`                     |
| `GET /api/v1/requests/:id`         | EN-05   | customer   | `id` entero positivo              | `requestDetailSchema`                   |
| `POST /api/v1/requests/:id/cancel` | EN-06   | customer   | `{ note?: string }`               | `requestDetailSchema`                   |
| `POST /api/v1/push-tokens`         | EN-07   | cualquiera | `pushTokenSchema`                 | 204                                     |

Esquemas nuevos (todos en `src/features/requests/requests.schema.ts` salvo el de avisos):

```ts
export const requestStatuses = [
  'pending',
  'in_review',
  'quoted',
  'confirmed',
  'dispatched',
  'delivered',
  'cancelled',
] as const;

export const requestListSearchSchema = z.object({
  status: z.enum(requestStatuses).optional(),
  page: z.coerce.number().int().positive().optional(),
});

export const requestSummarySchema = z.object({
  id: z.number().int(),
  reference: z.string(),
  type: z.enum(requestTypes),
  status: z.enum(requestStatuses),
  itemCount: z.number().int(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const requestPageSchema = z.object({
  items: z.array(requestSummarySchema),
  total: z.number().int(),
  page: z.number().int(),
  pageCount: z.number().int(),
}); // 20 por página, de la más reciente a la más antigua

export const requestDetailSchema = requestSummarySchema.extend({
  comment: z.string(),
  items: z.array(
    z.object({
      productId: z.number().int(),
      productName: z.string(),
      referencePrice: z.number(), // igual que productSummarySchema
      quantity: z.number().int(),
    }),
  ),
  history: z.array(
    z.object({
      fromStatus: z.enum(requestStatuses).nullable(),
      toStatus: z.enum(requestStatuses),
      changedByName: z.string(),
      note: z.string().nullable(),
      createdAt: z.iso.datetime({ offset: true }),
    }),
  ), // en orden cronológico
});

export const changeStatusSchema = z.object({
  requestId: z.number().int().positive(),
  to: z.enum(requestStatuses),
  note: z.string().trim().max(500),
});

// src/features/notifications/notifications.schema.ts (EN-07)
export const pushTokenSchema = z.object({
  token: z.string().regex(/^ExponentPushToken\[.+\]$/),
  platform: z.enum(['android', 'ios']),
});
```

Los tipos derivan de los esquemas (`z.infer`); no se escriben a mano. El precio se convierte a número
en el repositorio, como ya hace el catálogo.

## 5. Funciones de servidor del panel web

Siguen `.claude/skills/add-server-function/SKILL.md`: contrato en `*.schema.ts`, función en
`*.functions.ts`, consultas en `src/server/<módulo>/<módulo>.repository.ts` y, cuando hay
transacción o regla, servicio en `src/server/<módulo>/<módulo>.service.ts`.

| Función                                          | Archivo                                         | Middleware                  | Tarjeta |
| ------------------------------------------------ | ----------------------------------------------- | --------------------------- | ------- |
| `listRequests`                                   | `src/features/requests/requests.functions.ts`   | `withRole('sales','admin')` | EN-06   |
| `getRequest`                                     | `src/features/requests/requests.functions.ts`   | `withRole('sales','admin')` | EN-06   |
| `changeRequestStatus`                            | `src/features/requests/requests.functions.ts`   | `withRole('sales','admin')` | EN-06   |
| `listUsers`, `setUserRole`, `linkUserToCustomer` | `src/features/users/users.functions.ts`         | `withRole('admin')`         | EN-08   |
| `listAdminProducts`                              | `src/features/products/products.functions.ts`   | `withRole('sales','admin')` | EN-08   |
| `saveProduct`, `setProductActive`                | `src/features/products/products.functions.ts`   | `withRole('admin')`         | EN-08   |
| `listCustomers`                                  | `src/features/customers/customers.functions.ts` | `withRole('sales','admin')` | EN-08   |
| `saveCustomer`, `setCustomerActive`              | `src/features/customers/customers.functions.ts` | `withRole('admin')`         | EN-08   |
| `getRequestReport`                               | `src/features/reports/reports.functions.ts`     | `withRole('admin')`         | EN-09   |

- `listRequests` recibe `{ status?, q?, page? }`; `q` busca por referencia o razón social sin
  distinguir mayúsculas; orden: más antigua primero (se atiende en orden de llegada).
- `changeRequestStatus` valida con `changeStatusSchema` y `canTransition`, escribe estado e
  historial en una transacción, y después dispara el aviso (EN-07) **fuera** de la transacción: si el
  aviso falla, el cambio queda hecho y se registra el error en el log.
- `saveProduct` y `saveCustomer` crean si no hay `id` y editan si lo hay. Desactivar nunca borra.
- `getRequestReport` recibe `{ from, to }` (fechas) y devuelve `{ byStatus: {status,count}[],
  byCustomer: {customerId,businessName,count}[], total }`.

## 6. App móvil

Sigue `.claude/skills/build-mobile-screen/SKILL.md`. Cada módulo en
`mobile/src/features/<módulo>/{domain,data,presentation}`; rutas en `mobile/src/app/`.

| Pantalla o pieza                            | Ruta o archivo                                                                                                                                                        | Tarjeta |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Borrador de solicitud (varios productos)    | `features/requests/domain/request-draft.ts` (reductor puro con pruebas) y `features/requests/data/request-draft-provider.tsx` (contexto montado en `app/_layout.tsx`) | BR-03   |
| Botón «Agregar a la solicitud»              | `features/catalog/presentation/product-detail-screen.tsx`                                                                                                             | BR-03   |
| Nueva solicitud con varias líneas           | `app/requests/new.tsx` y `features/requests/presentation/new-request-screen.tsx`                                                                                      | BR-03   |
| Confirmación con referencia                 | `app/requests/created.tsx` (recibe `id` y `reference`)                                                                                                                | BR-03   |
| Mis solicitudes con filtro por estado       | `app/(tabs)/requests.tsx` y `features/requests/presentation/requests-screen.tsx`                                                                                      | BR-04   |
| Detalle con línea de tiempo                 | `app/requests/[requestId].tsx`                                                                                                                                        | BR-04   |
| Permiso de avisos y apertura desde el aviso | `features/notifications/` (domain, data, presentation)                                                                                                                | BR-06   |
| Crear cuenta                                | `app/sign-up.tsx` y `features/auth/presentation/sign-up-screen.tsx`                                                                                                   | BR-06   |

- El borrador vive en memoria mientras la app está abierta (no en el servidor ni en el
  almacenamiento seguro). Reglas del reductor: agregar un producto que ya está suma cantidades sin
  pasar de `REQUEST_QUANTITY_MAX`; quitar la última línea deja el borrador vacío; enviar con éxito lo
  vacía; un envío fallido lo conserva intacto.
- Lecturas con `queryOptions` en `features/<módulo>/data/<módulo>.queries.ts`; claves
  `['requests', 'list', search]` y `['requests', 'detail', id]`. Tras crear o cancelar, invalidar
  `['requests']`.
- Estados siempre en texto (además del color), con las claves de la sección 2.

## 7. Panel web

Sigue `.claude/skills/add-route/SKILL.md` y `.claude/skills/build-ui/SKILL.md`. Las rutas ya existen
como marcador (`ModulePlaceholder`) en `src/routes/dashboard/`; se reemplaza el marcador, no se crea
otra ruta.

| Ruta                   | Contenido                                                                                                                                     | Tarjeta |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `/dashboard/requests`  | Tabla con búsqueda (`q` en la URL), filtro por estado, detalle en un panel lateral (`Sheet`) con historial y cambio de estado con observación | BR-05   |
| `/dashboard/products`  | Tabla con búsqueda; formulario en diálogo para crear y editar; activar o desactivar                                                           | BR-07   |
| `/dashboard/customers` | Tabla de empresas; formulario; usuarios vinculados                                                                                            | BR-07   |
| `/dashboard/users`     | Tabla de usuarios con rol y empresa; cambiar rol; vincular a empresa                                                                          | BR-07   |
| `/dashboard/reports`   | Rango de fechas en la URL; totales por estado y por cliente                                                                                   | BR-08   |

Búsqueda, filtros y página viven en la URL (`validateSearch` con el esquema), nunca en estado local.

## 8. Avisos push (HU-10)

- En la app: `expo-notifications` y `expo-device`, instalados con `pnpm -F @fesa/mobile exec expo
  install expo-notifications expo-device` (elige la versión compatible con el SDK 58; no se fija a
  mano). El permiso se pide después del primer envío exitoso, con una pantalla previa que explica
  para qué; si el usuario lo niega, la app funciona igual y no vuelve a preguntar en esa sesión.
- Servicio de Expo Push (`https://exp.host/--/api/v2/push/send`) llamado desde
  `src/server/notifications/push.service.ts` con `fetch` del servidor; sin SDK nuevo salvo que la
  documentación vigente de Expo lo recomiende (justificarlo en el PR).
- Mensaje: título «Solicitud <referencia>», cuerpo «Ahora está: <estado en texto>», datos
  `{ requestId }`. Se envía a todos los `push_tokens` de los usuarios de la empresa dueña.
- Un token que Expo responde como `DeviceNotRegistered` se borra.
- En pruebas, el envío se reemplaza por una función inyectada que registra las llamadas; nunca se
  llama a Expo desde una prueba.

## 9. Pruebas

- **Unitarias** (lógica pura): junto al archivo, `*.test.ts`, con Vitest.
- **Base de datos** (repositorios, servicios, rutas API): `*.db.test.ts`, contra el Postgres local
  sembrado (`pnpm db:up`, `DATABASE_URL` de `.env`). Cada prueba crea sus propios datos con valores
  únicos y los borra al terminar; nunca depende del orden ni de los datos de otra prueba. En CI
  corren gracias a LU-09.
- **App** (flujos): Maestro en `mobile/.maestro/` (Luis).
- Cada criterio de aceptación de la tarjeta tiene al menos una prueba que lo demuestra, y el PR dice
  cuál.
