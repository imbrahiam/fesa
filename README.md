<img src="public/icon.png" width="56" height="56" alt="">

# FESA · Gestión comercial y pedidos

Aplicación móvil para que los clientes mayoristas de FESA, SRL consulten el catálogo, envíen
solicitudes de cotización y pedido, y sigan su estado desde el teléfono; y panel web para que el
personal comercial y los administradores las atiendan con referencia, responsable e historial.

Proyecto del equipo **FESA Digital (Grupo A)** para Seminario de Proyectos II (ISW-411, UAPA). Los
productos, precios y usuarios del repositorio son datos de prueba.

| Integrante        | Rol                     | Capa                       |
| ----------------- | ----------------------- | -------------------------- |
| Brahiam Montero   | Líder del proyecto      | Frontend (app móvil y web) |
| Enderson Estrella | Analista funcional      | Backend (API)              |
| Oliver Leo        | Diseño UI/UX            | Base de datos              |
| Luis Margarin     | Calidad y documentación | Gestión, calidad y entrega |

## Probar la beta en Android

El archivo `EquipoA_FESA.apk` de las semanas 5 y 6 corresponde al
[commit 0a80032](https://github.com/imbrahiam/fesa/tree/0a80032). La aplicación usa
[el servidor de pruebas](https://fesa.brahiam.com) y requiere internet.

1. Extraiga el APK del ZIP e instálelo en Android ARM64. Si Android indica que la firma es
   incompatible, anote las cantidades del borrador antes de desinstalar la versión anterior.
2. Inicie sesión con la cuenta de demostración del equipo. Use solo datos ficticios.
3. En «Catálogo», busque dos productos y pulse «Agregar» en cada uno. Suba la cantidad del
   primero a dos. «Ver solicitud» debe indicar dos productos distintos, aunque haya tres unidades.
4. Abra «Ver solicitud», elija «Cotización» y pulse «Enviar solicitud» una sola vez.
   Anote la referencia y compruebe que el estado sea «Pendiente de revisión».
5. Cierre y vuelva a abrir la aplicación. En «Solicitudes», filtre por «Pendiente de revisión»
   y abra la referencia. Compruebe las cantidades, los precios y la primera entrada del historial.

En Android 16 (emulador), la prueba del 14 de diciembre registró `COT-2026-0005` y recuperó
ambas líneas tras reiniciar. El panel de ventas y los cambios de estado siguen pendientes.
Para probar el detalle de un producto, ábralo desde el catálogo. La carga mediante un enlace
directo depende de EN-03. Consulte el [alcance de la beta](docs/entregas/semana-6.md).

## Avisos de estado en la versión de desarrollo

Con FESA abierta y conectada, el cliente recibe un aviso al cambiar el estado de una solicitud.
Tocar el aviso abre el detalle. No requiere permisos de notificaciones ni una cuenta de Expo.
Con la app cerrada o en segundo plano, los avisos push requieren configuración adicional.

El servidor distribuye los eventos en memoria mediante SSE. La entrega inmediata requiere que
la conexión y el cambio de estado pasen por el mismo proceso. Las consultas periódicas mantienen
los datos actualizados si se interrumpe la conexión de eventos.

## Empezar

Requisitos: Node 26, pnpm 12, Docker en ejecución y Git. Para la app, **Expo Go** en el teléfono
(App Store o Google Play) o un emulador. El detalle por sistema operativo está en
[`AGENTS.md`](AGENTS.md).

```sh
pnpm install
pnpm bootstrap <brahiam|enderson|oliver|luis>   # quién trabaja en este clon
pnpm dev --host                                 # servidor: API + panel web en http://localhost:3000
pnpm -F @fesa/mobile start                      # app: escanear el QR con Expo Go (misma Wi-Fi)
```

`pnpm bootstrap` verifica las herramientas, instala los hooks de Git y levanta PostgreSQL local
(puerto 5437) y el depósito de imágenes (puerto 9037) con migraciones y datos de prueba. La app
encuentra el servidor sola: usa la IP de la computadora que ejecuta Expo. Para otro servidor, define
`EXPO_PUBLIC_API_URL`.

| Comando                                                 | Para qué                                                          |
| ------------------------------------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                                              | Servidor de desarrollo (con `--host`, visible desde el teléfono). |
| `pnpm -F @fesa/mobile start`                            | Servidor de Expo para la app móvil.                               |
| `pnpm check`                                            | Mensajes, lint, tipos (web y móvil) y pruebas. Antes de cada PR.  |
| `pnpm fix`                                              | Aplica formato y correcciones seguras.                            |
| `pnpm test`                                             | Pruebas en modo observación.                                      |
| `pnpm build` · `pnpm start`                             | Compila y ejecuta el servidor de producción.                      |
| `pnpm db:up` · `db:generate` · `db:migrate` · `db:seed` | Base de datos local, migraciones y datos.                         |

## Stack

Ajustado tras la clínica técnica de la Semana 3: el producto pasa a ser una **aplicación móvil**. El
servidor ya construido se conserva como API y panel interno, así que se reutilizan la base de datos,
la autenticación y las reglas de negocio.

| Capa              | Tecnología                                                                       | Por qué                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| App móvil         | Expo SDK 58 (React Native 0.88), TypeScript, Expo Router, TanStack Query         | Una sola base de código para Android e iOS; se prueba en el teléfono con Expo Go sin compilar; el equipo ya conoce React y TypeScript. |
| Panel web         | React 19, TanStack Start (Router + Query), Tailwind 4, shadcn/ui                 | Personal comercial y administración trabajan en pantallas grandes con tablas; ya está construido.                                      |
| Lógica (API)      | Node.js (Nitro), rutas `/api/v1` y funciones de servidor, Zod, Better Auth, pino | Un solo lenguaje; los mismos contratos Zod validan en el teléfono, en la web y en el servidor; sesiones seguras en el dispositivo.     |
| Datos             | PostgreSQL 18, Drizzle ORM, depósito S3 para imágenes                            | Integridad relacional con restricciones; esquema y consultas tipadas; migraciones versionadas en SQL.                                  |
| Gestión y entrega | GitHub (PR, Actions, Projects), APK de Android, Docker                           | `main` protegida con revisión y CI; tablero de tareas junto al código; APK instalable para la entrega; servidor propio con PostgreSQL. |

## Arquitectura

**Patrón: Clean Architecture por módulos (features).** Cada capacidad del negocio (catálogo,
solicitudes, cuenta) es un módulo con tres capas: presentación, datos y dominio. Las dependencias
apuntan hacia adentro: la pantalla usa los datos, los datos usan el dominio, y el dominio no conoce a
nadie. El servidor repite la misma separación (ruta → función o servicio → repositorio → base de
datos), y los contratos Zod se comparten entre la app, la web y la API.

```mermaid
flowchart LR
  subgraph App["App móvil (Expo)"]
    P["Presentación<br/>pantallas y componentes"] --> D["Datos<br/>API + caché (TanStack Query)"]
    D --> Dom["Dominio<br/>tipos y reglas"]
  end
  subgraph Web["Panel web (TanStack Start)"]
    W["Pantallas de ventas y administración"]
  end
  C["Contratos Zod compartidos<br/>src/features/*/*.schema.ts"]
  Dom -.-> C
  D -- "HTTPS JSON + cookie de sesión" --> API
  W -- "funciones de servidor" --> API
  subgraph Server["Servidor (Nitro)"]
    API["API /api/v1 y Better Auth"] --> S["Servicios y reglas"] --> R["Repositorios (Drizzle)"]
  end
  R --> DB[("PostgreSQL")]
  API -.-> C
```

### Estructura de carpetas

```
mobile/                        App móvil (Expo). Responsable: Brahiam.
  src/app/                     Rutas de Expo Router: solo validan parámetros y muestran una pantalla.
    sign-in.tsx                Inicio de sesión: la única pantalla sin sesión.
    (tabs)/                    Pestañas (con sesión): Catálogo, Solicitudes, Cuenta.
    product/[productId].tsx    Detalle de producto.
    photo/[productId].tsx      Foto del producto a pantalla completa.
    requests/new.tsx           Formulario de solicitud.
  src/features/<módulo>/
    domain/                    Tipos y reglas, sin React ni red. Con pruebas.
    data/                      Llamadas a la API y consultas (TanStack Query).
    presentation/              Pantallas y componentes del módulo.
  src/components/ui/           Componentes compartidos (botones, campos, menú de filtro, estados...).
                               Reglas de diseño en DESIGN.md.
  src/core/                    Configuración, cliente HTTP, sesión, caché y tema.
src/                           Servidor y panel web.
  routes/api/v1/               API para la app móvil (Enderson).
  features/<módulo>/           *.schema.ts (contratos), *.functions.ts, *.queries.ts, components/.
  server/                      Solo servidor: reglas, repositorios, auth, logger. db/ es de Oliver.
messages/es.json               Todo el texto visible, de la web y de la app.
drizzle/                       Migraciones SQL.
docs/                          Tablero, guías de entregas y documentación del curso.
```

### Recorrido en la app

1. **Ruta.** Expo Router abre `src/app/product/[productId].tsx`, que valida el parámetro con Zod.
2. **Presentación.** La pantalla pide `catalogQueries.product(id)`; si el producto ya llegó en la lista,
   se muestra al instante desde la caché.
3. **Datos.** `core/http` llama `GET /api/v1/...` con la cookie de sesión guardada en el almacenamiento
   seguro del teléfono y valida la respuesta con el contrato compartido.
4. **Servidor.** La ruta valida la entrada, comprueba la sesión y el rol, y delega en el repositorio.
5. **Escritura.** Un formulario valida con el mismo esquema que el servidor, envía con `useMutation` e
   invalida la caché para que todas las pantallas se actualicen.

## Panel web y servidor

### Recorrido de una petición

1. **Navegador → servidor.** Llega `GET /catalog?category=plumbing`. El middleware global
   (`src/start.ts`) asigna un identificador de petición, la registra y protege las funciones de
   servidor contra CSRF.
2. **Ruta.** El enrutador valida los parámetros de la URL con un esquema Zod (`validateSearch`). Una
   URL mal escrita se degrada a valores por defecto; no rompe la página.
3. **Loader.** El `loader` de la ruta pide los datos a través de TanStack Query
   (`ensureQueryData`), que ejecuta la función de servidor.
4. **Función de servidor.** Vuelve a validar la entrada con el mismo esquema y delega en
   `src/server`, donde viven las reglas y las consultas.
5. **Base de datos.** Drizzle ejecuta SQL parametrizado sobre PostgreSQL.
6. **Respuesta.** El HTML sale del servidor con los datos ya pintados y la caché de consultas
   serializada. El navegador hidrata sin volver a pedir nada.
7. **Navegación posterior.** Al pasar el cursor sobre un enlace, el enrutador precarga código y
   datos; al hacer clic, la pantalla siguiente ya está lista. La anterior permanece visible hasta
   entonces.

### Decisiones

| Tema                      | Decisión                                                                                                      | Equivalente en Next.js                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Enrutamiento              | Rutas por archivo con árbol generado y tipado: un `Link` a una ruta o parámetro inexistente no compila.       | App Router, sin tipado de `searchParams`. |
| Estado en la URL          | Búsqueda, filtros y página viven en la URL, validados con Zod. Compartir o recargar conserva la vista.        | `useSearchParams` manual.                 |
| Lectura de datos          | `loader` + `queryOptions` + `useSuspenseQuery`: una sola entrada de caché para servidor y cliente.            | Server Components + `fetch`.              |
| Caché                     | TanStack Query: 60 s de frescura, 5 min en memoria, invalidación por clave tras cada mutación.                | `revalidateTag` / `revalidatePath`.       |
| Precarga                  | Por intención (hover o foco) en todos los enlaces.                                                            | `prefetch` de `next/link`.                |
| Escritura                 | Funciones de servidor `POST` con validación Zod y protección CSRF.                                            | Server Actions.                           |
| Frontera servidor/cliente | `src/server/**` está vetado en el paquete del navegador; la compilación falla si se filtra.                   | Paquete `server-only`.                    |
| Renderizado               | SSR con streaming e hidratación; cada ruta puede optar por otro modo.                                         | SSR / RSC.                                |
| Tema                      | Claro, oscuro y sistema, aplicado antes del primer pintado (sin parpadeo).                                    | `next-themes`.                            |
| Idioma                    | Interfaz solo en español con Paraglide; rutas y código en inglés. Añadir un idioma es un archivo de mensajes. | `next-intl`.                              |
| Observabilidad            | pino: una línea JSON por petición con `x-request-id`, duración y estado; datos sensibles censurados.          | Instrumentación propia.                   |
| Despliegue                | Nitro: el mismo código corre en Vercel (serverless) o en un contenedor Node.                                  | Atado a la plataforma.                    |

### Estructura del servidor

```
src/
  routes/                 Rutas por archivo (inglés). __root es el documento; _site, el sitio público.
    api/                  Rutas de servidor para clientes externos (salud, webhooks).
  features/<feature>/     Un módulo por capacidad del negocio.
    *.schema.ts           Contratos Zod compartidos por URL, formulario y servidor.
    *.functions.ts        Funciones de servidor: validan y delegan.
    *.queries.ts          Claves y opciones de consulta.
    components/           Componentes del módulo.
  server/                 Solo servidor: entorno, logger, reglas y consultas.
    db/                   Esquema y cliente de Drizzle.
  middleware/             Middleware de petición.
  components/             Componentes compartidos; ui/ es shadcn.
  lib/                    Utilidades de cliente (tema, formato).
  router.tsx              Enrutador y caché de consultas.
  start.ts                Middleware global.
messages/es.json          Todo el texto visible.
drizzle/                  Migraciones SQL.
scripts/                  Preparación del entorno, datos de prueba y verificaciones.
```

Un módulo nuevo (por ejemplo, solicitudes) repite la forma de `features/catalog`.

## Acceso y panel

- **Sesiones** con [Better Auth](https://www.better-auth.com) sobre las tablas `users`, `sessions`,
  `accounts` y `verifications`: correo y contraseña, cookie de sesión `HttpOnly`, y tres roles
  (`customer`, `sales`, `admin`). Quien se registra es cliente; el rol nunca viene del navegador.
- **Dos barreras.** La ruta `/dashboard` exige sesión en `beforeLoad` y cada módulo comprueba su rol;
  además, toda función de servidor privada usa el middleware `authenticated` o `withRole(...)`.
- **Panel.** `/dashboard` trae menú lateral flotante según el rol, migas de pan a partir de las rutas
  y la configuración (perfil, apariencia, seguridad) como diálogo flotante con su sección en la URL.
  Solicitudes, productos, clientes, reportes y usuarios están enlazados y protegidos, con su vista
  vacía lista para que su responsable la construya.
- **Usuarios de prueba** (solo en la base local, contraseña `fesa-demo-2026`): `admin@fesa.test`,
  `ventas@fesa.test` y `cliente@fesa.test`.

- **Imágenes de productos.** Viven en un depósito compatible con S3 (SeaweedFS en local). La base
  guarda solo la clave del objeto; `pnpm db:seed` sube las fotos de `seed/product-images`, así que
  cada máquina queda con el catálogo ilustrado sin copiar archivos a mano.

Los logotipos de las marcas pertenecen a sus dueños y se muestran solo para indicar qué distribuye
FESA. El mapa usa contornos de geoBoundaries (CC BY 4.0).
Las fotografías y el logotipo de la página de inicio pertenecen a FESA, SRL y provienen de su sitio
público; se usan solo con fines académicos.

## Entornos y despliegue

| Variable              | Descripción                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`        | Conexión a PostgreSQL. En local la crea `pnpm bootstrap`. La beta usa PostgreSQL en Docker.            |
| `LOG_LEVEL`           | `fatal` a `trace`. Por defecto `info`.                                                                 |
| `STORAGE_PUBLIC_URL`  | Dirección pública del depósito de imágenes. En local, el contenedor `storage` (puerto 9037).           |
| `BETTER_AUTH_SECRET`  | Firma las cookies de sesión. En producción, un valor propio de `openssl rand -base64 32`.              |
| `BETTER_AUTH_URL`     | Origen público de la aplicación. Los inicios de sesión desde otro origen se rechazan.                  |
| `EXPO_PUBLIC_API_URL` | (App móvil) Dirección del servidor. Sin ella, la app usa la computadora que ejecuta Expo, puerto 3000. |

- **Alternativa con Vercel y Neon.** Importar el repositorio en Vercel y definir `DATABASE_URL`, `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL`. Nitro detecta la
  plataforma; cada PR recibe una URL de vista previa. Las migraciones se aplican con
  `pnpm db:migrate` apuntando a la base correspondiente.
- **Docker.** `docker compose --profile app up --build` levanta la imagen de producción junto a la
  base local. La imagen es _distroless_: sin shell ni gestor de paquetes, usuario sin privilegios,
  con verificación de salud en `/api/health`.

## Forma de trabajo

- Cada integrante es responsable de una capa y solo modifica sus rutas; lo define
  [`ownership.json`](ownership.json) y lo verifican un hook de Git y la integración continua.
- Todo cambio entra a `main` por PR con CI en verde, revisado por el líder. El hook `pre-push`
  rechaza un push directo a `main` de cualquier integrante que no sea el líder.
- Ramas `<integrante>/<tipo>/<descripcion>`, commits con
  [Conventional Commits](https://www.conventionalcommits.org) en inglés.
- El tablero es GitHub Projects; las tareas y el backlog están en [`docs/tareas.md`](docs/tareas.md)
  y [`docs/backlog.md`](docs/backlog.md). Las entregas del curso tienen su guía en
  [`docs/entregas/`](docs/entregas).
- Quien use un asistente de IA debe hacerlo bajo las reglas de [`AGENTS.md`](AGENTS.md).
