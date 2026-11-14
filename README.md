<img src="public/icon.png" width="56" height="56" alt="">

# FESA · Plataforma de gestión comercial y pedidos

Portal web para que los clientes mayoristas de FESA, SRL consulten el catálogo, envíen solicitudes
de cotización y pedido, y sigan su estado; y para que el personal comercial las atienda con
referencia, responsable e historial.

Proyecto del equipo **FESA Digital** para Seminario de Proyectos II (UAPA). Los productos y precios
del repositorio son datos de prueba.

## Empezar

Requisitos: Node 26, pnpm 12, Docker en ejecución y Git. El detalle por sistema operativo está en
[`AGENTS.md`](AGENTS.md).

```sh
pnpm install
pnpm bootstrap <brahiam|enderson|oliver|luis>   # quién trabaja en este clon
pnpm dev                                        # http://localhost:3000
```

`pnpm bootstrap` verifica las herramientas, instala los hooks de Git y levanta PostgreSQL local
(puerto 5437) con migraciones y datos de prueba.

| Comando                                                 | Para qué                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                                              | Servidor de desarrollo.                                       |
| `pnpm check`                                            | Mensajes, lint, tipos y pruebas. Debe pasar antes de cada PR. |
| `pnpm fix`                                              | Aplica formato y correcciones seguras.                        |
| `pnpm test`                                             | Pruebas en modo observación.                                  |
| `pnpm build` · `pnpm start`                             | Compila y ejecuta la versión de producción.                   |
| `pnpm db:up` · `db:generate` · `db:migrate` · `db:seed` | Base de datos local, migraciones y datos.                     |

## Stack

| Capa              | Tecnología                                                               | Por qué                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Interfaz          | React 19, TanStack Start (Router + Query), Tailwind 4, shadcn/ui         | Rutas, parámetros y datos tipados de extremo a extremo; SSR con streaming; componentes accesibles sin diseñar un sistema propio. |
| Lógica            | Funciones de servidor de TanStack Start sobre Node.js (Nitro), Zod, pino | Un solo lenguaje y un solo proyecto; cada entrada se valida en el servidor; registros estructurados.                             |
| Datos             | PostgreSQL 18, Drizzle ORM                                               | Integridad relacional con restricciones; esquema y consultas tipadas; migraciones versionadas en SQL.                            |
| Gestión y entrega | GitHub (PR + Actions), Trello, Vercel, Neon, Docker                      | Revisión obligatoria, vista previa por cambio y cero servidores que administrar.                                                 |

## Arquitectura

Una sola aplicación full-stack. No hay una API separada que mantener: la interfaz llama funciones
de servidor tipadas, y el compilador impide que el código de servidor llegue al navegador.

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

### Estructura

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

| Variable             | Descripción                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`       | Conexión a PostgreSQL. En local la crea `pnpm bootstrap`; en producción es la cadena _pooled_ de Neon. |
| `LOG_LEVEL`          | `fatal` a `trace`. Por defecto `info`.                                                                 |
| `STORAGE_PUBLIC_URL` | Dirección pública del depósito de imágenes. En local, el contenedor `storage` (puerto 9037).           |
| `BETTER_AUTH_SECRET` | Firma las cookies de sesión. En producción, un valor propio de `openssl rand -base64 32`.              |
| `BETTER_AUTH_URL`    | Origen público de la aplicación. Los inicios de sesión desde otro origen se rechazan.                  |

- **Vercel + Neon.** Importar el repositorio en Vercel y definir `DATABASE_URL`, `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL`. Nitro detecta la
  plataforma; cada PR recibe una URL de vista previa. Las migraciones se aplican con
  `pnpm db:migrate` apuntando a la base correspondiente.
- **Docker.** `docker compose --profile app up --build` levanta la imagen de producción junto a la
  base local. La imagen es _distroless_: sin shell ni gestor de paquetes, usuario sin privilegios,
  con verificación de salud en `/api/health`.

## Forma de trabajo

- Cada integrante es responsable de una capa y solo modifica sus rutas; lo define
  [`ownership.json`](ownership.json) y lo verifican un hook de Git y la integración continua.
- Ramas `<integrante>/<tipo>/<descripcion>`, commits con
  [Conventional Commits](https://www.conventionalcommits.org) en inglés, PR hacia `main` revisado
  por el líder.
- Las tareas están en [`docs/tareas.md`](docs/tareas.md), listas para pasar a Trello.
- Quien use un asistente de IA debe hacerlo bajo las reglas de [`AGENTS.md`](AGENTS.md).

| Integrante        | Rol                     | Capa                       |
| ----------------- | ----------------------- | -------------------------- |
| Brahiam Montero   | Líder del proyecto      | Frontend                   |
| Enderson Estrella | Analista funcional      | Backend                    |
| Oliver Leo        | Diseño UI/UX            | Base de datos              |
| Luis Margarin     | Calidad y documentación | Gestión, calidad y entrega |
