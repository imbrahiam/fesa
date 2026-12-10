# Plan de pruebas

Casos de prueba por historia de usuario (`docs/backlog.md`). Cada criterio de aceptación del backlog
aparece en al menos un caso. Responsable: Luis (calidad). Las reglas de roles, estados y errores
salen de `docs/especificacion.md` §1–§4.

## Cómo se ejecutan

| Tipo               | Herramienta                          | Comando                                                       |
| ------------------ | ------------------------------------ | ------------------------------------------------------------- |
| Unitaria y de base | Vitest (`*.test.ts`, `*.db.test.ts`) | `pnpm db:up` y luego `pnpm check` (en CI corre en cada PR)    |
| Flujo de la app    | [Maestro](https://maestro.dev)       | `maestro test mobile/.maestro` (ver abajo)                    |
| Flujo del panel    | Playwright (`e2e/`, LU-07)           | Pendiente de LU-07                                            |
| Manual             | Teléfono real con el APK (LU-12)     | Recorrer los pasos y anotar el resultado en la tabla de LU-12 |

**Flujos de Maestro.** Requisitos: Maestro instalado (`curl -fsSL https://get.maestro.mobile.dev |
bash`), un emulador Android abierto (los flujos cierran el menú de Expo Go con la tecla atrás, que
solo existe en Android), la base local con datos (`pnpm db:up`) y
dos terminales con `pnpm dev --host` y `pnpm -F @fesa/mobile start`. La app se abre en Expo Go con la
dirección que muestra Expo; si no es la de por defecto (`exp://127.0.0.1:8081`, sirve con
`adb reverse tcp:8081 tcp:8081` en Android), se pasa con `-e APP_URL=exp://<ip>:8081`.

```sh
maestro test mobile/.maestro                         # todos los flujos
maestro test -e APP_URL=exp://192.168.1.20:8081 mobile/.maestro/sign-in.yaml
```

Los flujos ubican los elementos por sus textos visibles (`messages/es.json`); si cambia un texto,
cambia el flujo. Cada flujo empieza con la app limpia (`common/open-app.yaml`), así que no depende de otro.
Última ejecución: 9 dic, emulador Pixel (Android) con Expo Go 58, 2/2 flujos en verde.

**Usuarios de prueba** (solo en la base local y en el servidor de pruebas), clave `fesa-demo-2026`:
`cliente@fesa.test` (customer), `ventas@fesa.test` (sales), `admin@fesa.test` (admin).

**Crítico** = si falla, la beta no se entrega. LU-07 automatiza todos los críticos.

**Estado** de la historia en `main` al 9 dic: ✅ construida · ⏳ en desarrollo (los casos se ejecutan
cuando su tarjeta esté integrada).

## Casos

### HU-01 · Iniciar sesión (app) ✅

| ID      | Precondición    | Pasos                                                              | Resultado esperado                                                              | Tipo       | Crítico | Prueba                         |
| ------- | --------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ---------- | ------- | ------------------------------ |
| CP-01-1 | App sin sesión  | Escribir `cliente@fesa.test` y `fesa-demo-2026`; tocar «Ingresar»  | Abre la pestaña «Catálogo»                                                      | Automático | Sí      | `mobile/.maestro/sign-in.yaml` |
| CP-01-2 | App sin sesión  | Escribir `cliente@fesa.test` y una clave errónea; tocar «Ingresar» | Muestra «El correo o la contraseña no son correctos.» y el correo sigue escrito | Automático | Sí      | `mobile/.maestro/sign-in.yaml` |
| CP-01-3 | App sin sesión  | Escribir `cliente` (sin dominio) y una clave; tocar «Ingresar»     | Muestra «Escriba un correo válido.»                                             | Automático | No      | `mobile/.maestro/sign-in.yaml` |
| CP-01-4 | Sesión iniciada | Cerrar la app por completo y volver a abrirla                      | Entra directo al catálogo, sin pedir la clave                                   | Manual     | Sí      | LU-12                          |
| CP-01-5 | Sesión iniciada | «Cuenta» → «Cerrar sesión»                                         | Vuelve a «Ingrese a su cuenta»; atrás no muestra datos privados                 | Automático | Sí      | `mobile/.maestro/sign-in.yaml` |

### HU-02 · Crear cuenta desde la app ⏳ (BR-06)

| ID      | Precondición    | Pasos                                                          | Resultado esperado                                        | Tipo   | Crítico | Prueba |
| ------- | --------------- | -------------------------------------------------------------- | --------------------------------------------------------- | ------ | ------- | ------ |
| CP-02-1 | App sin sesión  | Crear cuenta con nombre, correo nuevo y clave de 10 caracteres | Entra a la app; en el panel, el usuario tiene rol cliente | Manual | No      | —      |
| CP-02-2 | App sin sesión  | Crear cuenta con una clave de 9 caracteres                     | Se rechaza con un mensaje junto al campo                  | Manual | No      | —      |
| CP-02-3 | Correo ya usado | Crear cuenta con `cliente@fesa.test`                           | Se rechaza con un mensaje claro; no se crea otro usuario  | Manual | No      | —      |

### HU-03 · Asignar roles (panel) ⏳ (Sprint 3)

| ID      | Precondición       | Pasos                                                     | Resultado esperado                                         | Tipo   | Crítico | Prueba |
| ------- | ------------------ | --------------------------------------------------------- | ---------------------------------------------------------- | ------ | ------- | ------ |
| CP-03-1 | Sesión de `admin`  | Cambiar el rol de un usuario de cliente a ventas          | El usuario ve los módulos de ventas en su siguiente acción | Manual | No      | —      |
| CP-03-2 | Sesión de `ventas` | Intentar abrir la administración de usuarios (menú o URL) | No aparece en el menú; por URL se niega el acceso          | Manual | Sí      | —      |

### HU-04 · Buscar y filtrar el catálogo (app) ✅

| ID      | Precondición                 | Pasos                                    | Resultado esperado                                                         | Tipo       | Crítico | Prueba                                  |
| ------- | ---------------------------- | ---------------------------------------- | -------------------------------------------------------------------------- | ---------- | ------- | --------------------------------------- |
| CP-04-1 | Sesión cliente               | Buscar `martillo`                        | Aparece «Martillo de uña 16 oz»                                            | Automático | Sí      | `mobile/.maestro/catalog-search.yaml`   |
| CP-04-2 | Sesión cliente               | Buscar `fer-0001` (código en minúsculas) | Aparece «Martillo de uña 16 oz»                                            | Automático | Sí      | `mobile/.maestro/catalog-search.yaml`   |
| CP-04-3 | Sesión cliente               | Buscar `xyz-no-existe`                   | «Sin resultados» con el botón «Quitar filtros»; al tocarlo vuelve la lista | Automático | No      | `mobile/.maestro/catalog-search.yaml`   |
| CP-04-4 | Sesión cliente               | Elegir la categoría «Plomería»           | Solo productos de plomería                                                 | Manual     | No      | LU-12                                   |
| CP-04-5 | Producto inactivo en la base | Buscar su nombre                         | No aparece                                                                 | Base       | Sí      | EN-03 (`catalog.repository.db.test.ts`) |

### HU-05 · Detalle de producto (app) ⏳ (EN-03)

| ID      | Precondición    | Pasos                                          | Resultado esperado                                                                                      | Tipo       | Crítico | Prueba                                |
| ------- | --------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------- | ------- | ------------------------------------- |
| CP-05-1 | Sesión cliente  | Abrir «Martillo de uña 16 oz»                  | Foto, «Código» FER-0001, «Categoría», «Descripción», «Disponibilidad» en texto y «Precio de referencia» | Automático | Sí      | `mobile/.maestro/catalog-search.yaml` |
| CP-05-2 | Detalle abierto | Tocar la foto                                  | La foto se abre a pantalla completa                                                                     | Manual     | No      | LU-12                                 |
| CP-05-3 | —               | `GET /api/v1/products/999999` y de un inactivo | 404 `not_found`; en la app, «Producto no disponible»                                                    | Base       | Sí      | EN-03                                 |

### HU-06 · Enviar una solicitud (app) ⏳ (EN-04, BR-03)

| ID      | Precondición       | Pasos                                                              | Resultado esperado                                                    | Tipo       | Crítico | Prueba                                      |
| ------- | ------------------ | ------------------------------------------------------------------ | --------------------------------------------------------------------- | ---------- | ------- | ------------------------------------------- |
| CP-06-1 | Sesión cliente     | Agregar dos productos con cantidades 2 y 5; enviar como cotización | Se crea la solicitud con las dos líneas                               | Automático | Sí      | LU-07 (`mobile/.maestro/request-flow.yaml`) |
| CP-06-2 | Borrador vacío     | Intentar enviar                                                    | No se puede enviar sin productos                                      | Manual     | No      | —                                           |
| CP-06-3 | Sesión cliente     | `POST /api/v1/requests` con cantidad 0, negativa o decimal         | 400 `invalid_input`; no se crea nada                                  | Base       | Sí      | LU-07 (`*.db.test.ts`)                      |
| CP-06-4 | Sesión cliente     | Comentario de 501 caracteres                                       | Se rechaza; con 500 se acepta                                         | Base       | No      | EN-04                                       |
| CP-06-5 | Servidor apagado   | Enviar la solicitud                                                | Error junto al botón; productos, cantidades y comentario se conservan | Manual     | Sí      | LU-12                                       |
| CP-06-6 | Sesión de `ventas` | `POST /api/v1/requests`                                            | 403 `forbidden`                                                       | Base       | No      | EN-04                                       |

### HU-07 · Referencia única (app) ⏳ (EN-04)

| ID      | Precondición   | Pasos                                           | Resultado esperado                                                                  | Tipo       | Crítico | Prueba                 |
| ------- | -------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------- | ---------- | ------- | ---------------------- |
| CP-07-1 | Sesión cliente | Enviar una cotización y un pedido               | Confirmación con `COT-2026-NNNN` / `PED-2026-NNNN`, fecha y «Pendiente de revisión» | Automático | Sí      | LU-07                  |
| CP-07-2 | —              | Crear 10 solicitudes a la vez del mismo tipo    | 10 referencias distintas y consecutivas                                             | Base       | Sí      | EN-04 (`*.db.test.ts`) |
| CP-07-3 | —              | `formatReference('quote', 2026, 1)` y con 10000 | `COT-2026-0001` y `COT-2026-10000`                                                  | Unitaria   | No      | EN-04                  |

### HU-08 · Mis solicitudes (app) ⏳ (EN-05, BR-04)

| ID      | Precondición                  | Pasos                                        | Resultado esperado                                                 | Tipo       | Crítico | Prueba        |
| ------- | ----------------------------- | -------------------------------------------- | ------------------------------------------------------------------ | ---------- | ------- | ------------- |
| CP-08-1 | Cliente con solicitudes       | Abrir «Solicitudes»                          | Lista con referencia, fecha, número de productos y estado en texto | Automático | Sí      | LU-07         |
| CP-08-2 | Solicitudes en varios estados | Filtrar por «Pendiente de revisión»          | Solo las pendientes                                                | Manual     | No      | LU-12         |
| CP-08-3 | Dos empresas con solicitudes  | El cliente A pide la lista y el detalle de B | La lista no incluye las de B; el detalle de B responde 404         | Base       | Sí      | LU-07 / EN-05 |

### HU-09 · Historial de una solicitud (app) ⏳ (EN-05, BR-04)

| ID      | Precondición                        | Pasos            | Resultado esperado                                                                | Tipo   | Crítico | Prueba |
| ------- | ----------------------------------- | ---------------- | --------------------------------------------------------------------------------- | ------ | ------- | ------ |
| CP-09-1 | Solicitud con dos cambios de estado | Abrir el detalle | Cada cambio con estado anterior y nuevo, quién, cuándo y la observación, en orden | Manual | No      | LU-12  |

### HU-10 · Aviso al cambiar el estado ⏳ (EN-07, BR-06)

| ID      | Precondición                  | Pasos                                     | Resultado esperado                                                               | Tipo   | Crítico | Prueba |
| ------- | ----------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------- | ------ | ------- | ------ |
| CP-10-1 | Cliente con permiso de avisos | Ventas cambia el estado de su solicitud   | Llega un aviso con la referencia y el nuevo estado; al tocarlo abre la solicitud | Manual | No      | LU-12  |
| CP-10-2 | Dos clientes con avisos       | Ventas cambia una solicitud del cliente A | Solo el teléfono de A recibe el aviso                                            | Base   | Sí      | EN-07  |
| CP-10-3 | Cliente que negó el permiso   | Usar la app y enviar una solicitud        | Todo funciona sin avisos                                                         | Manual | No      | LU-12  |

### HU-11 · Solicitudes pendientes (panel) ⏳ (EN-06, BR-05)

| ID      | Precondición       | Pasos                                          | Resultado esperado                              | Tipo       | Crítico | Prueba         |
| ------- | ------------------ | ---------------------------------------------- | ----------------------------------------------- | ---------- | ------- | -------------- |
| CP-11-1 | Sesión de `ventas` | Abrir «Solicitudes» en el panel                | Pendientes, de la más antigua a la más reciente | Automático | Sí      | LU-07 (`e2e/`) |
| CP-11-2 | Sesión de `ventas` | Buscar por referencia y por nombre del cliente | Encuentra la solicitud en ambos casos           | Automático | No      | LU-07 (`e2e/`) |

### HU-12 · Cambiar el estado con observación (panel) ⏳ (EN-06, BR-05)

| ID      | Precondición                       | Pasos                                                  | Resultado esperado                                                   | Tipo       | Crítico | Prueba         |
| ------- | ---------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- | ---------- | ------- | -------------- |
| CP-12-1 | Solicitud pendiente                | Ventas la pasa a «En revisión» con una observación     | La fila cambia sin recargar; el cliente ve el nuevo estado en la app | Automático | Sí      | LU-07          |
| CP-12-2 | Solicitud pendiente                | Cambiar el estado sin observación                      | Error junto al campo; el estado no cambia                            | Automático | Sí      | LU-07 (`e2e/`) |
| CP-12-3 | Solicitud pendiente                | Pasarla directo a «Entregada» por la API               | 409 `invalid_transition`; ni el estado ni el historial cambian       | Base       | Sí      | EN-06          |
| CP-12-4 | —                                  | `canTransition` para cada fila de §2 y tres prohibidas | Permitidas → verdadero; prohibidas → falso                           | Unitaria   | Sí      | EN-06          |
| CP-12-5 | Cliente dueño, solicitud pendiente | Cancelarla desde la app                                | Queda «Cancelada»; desde otro estado no aparece el botón             | Manual     | No      | LU-12          |

### HU-13 · Administrar productos (panel) ⏳ (Sprint 3)

| ID      | Precondición                    | Pasos                                    | Resultado esperado                                       | Tipo   | Crítico | Prueba                            |
| ------- | ------------------------------- | ---------------------------------------- | -------------------------------------------------------- | ------ | ------- | --------------------------------- |
| CP-13-1 | Sesión de `admin`               | Crear un producto con un código ya usado | Se rechaza con un mensaje claro                          | Manual | No      | —                                 |
| CP-13-2 | —                               | Guardar un producto con precio negativo  | La base lo rechaza (`products_reference_price_positive`) | Base   | Sí      | `src/server/db/schema.db.test.ts` |
| CP-13-3 | Producto usado en una solicitud | Desactivarlo                             | Sale del catálogo; la solicitud antigua aún lo muestra   | Manual | No      | —                                 |
| CP-13-4 | Sesión de `ventas`              | Abrir productos en el panel              | Los ve, pero sin botones de crear, editar o desactivar   | Manual | No      | —                                 |

### HU-14 · Registrar clientes (panel) ⏳ (Sprint 3)

| ID      | Precondición             | Pasos                                    | Resultado esperado                      | Tipo   | Crítico | Prueba |
| ------- | ------------------------ | ---------------------------------------- | --------------------------------------- | ------ | ------- | ------ |
| CP-14-1 | Sesión de `admin`        | Registrar un cliente con un RNC ya usado | Se rechaza                              | Manual | No      | —      |
| CP-14-2 | Usuario ya vinculado a A | Vincularlo también a B                   | Se rechaza: pertenece a un solo cliente | Manual | No      | —      |

### HU-15 · Reportes (panel) ⏳ (Sprint 4)

| ID      | Precondición                | Pasos                      | Resultado esperado                                | Tipo   | Crítico | Prueba |
| ------- | --------------------------- | -------------------------- | ------------------------------------------------- | ------ | ------- | ------ |
| CP-15-1 | Solicitudes en varios meses | Ver el reporte de un mes   | Los totales coinciden con una consulta SQL a mano | Base   | No      | EN-09  |
| CP-15-2 | Sesión de `ventas`          | Abrir `/dashboard/reports` | No tiene acceso                                   | Manual | No      | —      |

## Registro de ejecución

Se llena en cada ronda (beta del 15 dic con LU-12, entrega final con LU-08): fecha, versión del APK
o commit, resultado por caso (pasa / falla con el número del issue `bug`) y severidad.
