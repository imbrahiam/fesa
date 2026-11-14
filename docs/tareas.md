# Tareas del equipo FESA Digital

Cada bloque `###` es una tarjeta de Trello: el título es el nombre de la tarjeta, **Etiquetas** y
**Vence** van en sus campos, la descripción se pega tal cual y la lista de casillas es el checklist.
Cada tarjeta tiene un solo responsable y solo esa persona (o su asistente de IA) la trabaja.

**Listas del tablero:** Product Backlog · Sprint actual · En curso · En revisión · Terminado.

**Definición de terminado:** se cumplen los criterios de aceptación, `pnpm check` y `pnpm build`
pasan, el cambio se probó en la aplicación, y el PR fue aprobado por el líder.

| Integrante        | Rol                     | Capa                       | Prefijo de rama |
| ----------------- | ----------------------- | -------------------------- | --------------- |
| Brahiam Montero   | Líder del proyecto      | Frontend                   | `brahiam/`      |
| Enderson Estrella | Analista funcional      | Backend                    | `enderson/`     |
| Oliver Leo        | Diseño UI/UX            | Base de datos              | `oliver/`       |
| Luis Margarin     | Calidad y documentación | Gestión, calidad y entrega | `luis/`         |

**Calendario** (14 semanas desde el 9 de noviembre de 2026; ajustar si el curso lo cambia):
Preparación 9–22 nov · Sprint 1: 23 nov–6 dic · Sprint 2: 7–20 dic · Sprint 3: 21 dic–3 ene ·
Sprint 4: 4–17 ene · Sprint 5: 18–31 ene · Sprint 6: 1–14 feb.

---

## Semana 2 · Todos (vence miércoles 18 de noviembre, 23:58)

### [EQ-01] Preparar mi entorno de trabajo

- **Responsable:** cada integrante · **Etiquetas:** Preparación · **Vence:** 16 nov
- **Descripción:** Clonar el repositorio y dejarlo funcionando siguiendo `AGENTS.md`, sección Setup.
- [ ] Instalar Git, Node 26, pnpm 12, Docker y GitHub CLI
- [ ] Configurar `git config user.name` y `user.email` con mi cuenta de GitHub
- [ ] Ejecutar `pnpm install` y `pnpm bootstrap <mi-nombre>`
- [ ] Abrir `http://localhost:3000` y ver el catálogo con datos
- [ ] Enviar mi usuario de GitHub al líder para recibir acceso
- **Criterio de aceptación:** `pnpm check` pasa en mi equipo y `git config fesa.member` muestra mi nombre.

### [EQ-02] Diagrama de arquitectura de mi capa

- **Responsable:** cada integrante (ver su tarjeta abajo) · **Etiquetas:** Entrega académica · **Vence:** 17 nov (el líder valida; se sube el 18)
- **Descripción:** Diagrama visual individual en Miro, Draw.io o Canva que muestre cómo se conectan
  las herramientas de mi capa con el resto del sistema. Se evalúa: diagrama limpio, flujo de datos
  claro y etiquetas técnicas precisas.
- [ ] Leer el `README.md`, sección Arquitectura, y el código de mi capa
- [ ] Dibujar los componentes de mi capa con nombre y versión de cada tecnología
- [ ] Dibujar las flechas con el dato que viaja y el protocolo (HTTPS, SQL, webhook…)
- [ ] Mostrar las conexiones con las otras tres capas
- [ ] Enviarlo al líder para validación antes del 17 nov
- [ ] Exportar como `NombreApellido_DiagramaStack.png` y subirlo al aula virtual
- **Criterio de aceptación:** validado por el líder contra el código real y subido antes del 18 nov, 23:58.

---

## Brahiam Montero · Líder y Frontend

### [BR-01] Diagrama de la capa Frontend

- **Etiquetas:** Entrega académica, Frontend · **Vence:** 17 nov
- **Descripción:** Navegador, SSR e hidratación, enrutador tipado, estado en la URL, loaders, caché
  de TanStack Query, precarga, funciones de servidor como frontera, tema e i18n.
- [ ] Recorrido de una navegación: enlace → precarga → loader → caché → render
- [ ] Qué se ejecuta en el servidor y qué en el navegador
- [ ] Tiempos de caché e invalidación tras mutaciones
- **Criterio de aceptación:** cada decisión del diagrama se puede señalar en `src/router.tsx` o en una ruta.

### [BR-02] Validar los diagramas del equipo y entregar la ficha

- **Etiquetas:** Entrega académica, Gestión · **Vence:** 18 nov
- [ ] Revisar backend, base de datos y gestión contra el código
- [ ] Devolver observaciones a cada integrante
- [ ] Subir `EquipoA_FichaStackSemana2.docx`
- **Criterio de aceptación:** los cuatro diagramas son coherentes entre sí y con la ficha.

### [BR-03] Repositorio, accesos y tablero

- **Etiquetas:** Gestión · **Vence:** 16 nov
- [ ] Invitar a los integrantes al repositorio de GitHub
- [ ] Proteger `main`: PR obligatorio, CI en verde, una aprobación
- [ ] Crear el tablero de Trello y cargar estas tarjetas
- **Criterio de aceptación:** nadie puede subir directo a `main` y cada integrante ve sus tarjetas.

### [BR-04] Estructura de la aplicación autenticada ✅

- **Etiquetas:** Frontend, RF-01 · **Sprint:** 2 · **Estado:** hecho por el líder en la base del proyecto
- **Descripción:** `/login`, `/register` y el panel `/dashboard` con menú lateral por rol, migas de pan, configuración flotante y guardia en `beforeLoad`.
- [x] Rutas `/login` y `/register` con formulario (shadcn) y errores junto al campo
- [x] Panel protegido con menú según rol (cliente, ventas, administrador)
- [x] Redirección de vuelta a la página solicitada tras iniciar sesión
- [x] Módulos enlazados con vista vacía: `/dashboard/requests`, `/products`, `/customers`, `/reports`, `/users`
- **Criterio de aceptación:** sin sesión, cualquier ruta protegida lleva a `/login`; con sesión, el menú muestra solo lo permitido al rol.

### [BR-05] Detalle de producto

- **Etiquetas:** Frontend, RF-02, RF-03 · **Sprint:** 2 · **Depende de:** EN-04
- [ ] Ruta `/catalog/$productId` con nombre, categoría, descripción y disponibilidad
- [ ] Precarga al pasar el cursor desde el catálogo
- [ ] Estado "no encontrado"
- **Criterio de aceptación:** el HTML del servidor ya contiene los datos del producto.

### [BR-06] Formulario de solicitud de cotización o pedido

- **Etiquetas:** Frontend, RF-04, RF-05 · **Sprint:** 3 · **Depende de:** EN-05, OL-05
- [ ] Ruta `/dashboard/requests/new`: agregar productos, cantidad por producto y comentario
- [ ] Validación de cantidades positivas y al menos un producto
- [ ] Confirmación con referencia, fecha y estado "Pendiente de revisión"
- **Criterio de aceptación:** una solicitud válida muestra su referencia; una inválida conserva lo escrito y marca el campo.

### [BR-07] Mis solicitudes: lista, estado e historial

- **Etiquetas:** Frontend, RF-06, RF-07 · **Sprint:** 4 · **Depende de:** EN-06
- [ ] Ruta `/dashboard/requests` (ya enlazada) con filtros por estado y tipo en la URL
- [ ] Ruta `/dashboard/requests/$requestId` con línea de tiempo del historial
- [ ] Estados expresados con texto además de color
- **Criterio de aceptación:** un cliente solo ve sus solicitudes y el historial coincide con los cambios registrados.

### [BR-08] Panel comercial de solicitudes

- **Etiquetas:** Frontend, RF-09, RF-10 · **Sprint:** 4 · **Depende de:** EN-06
- [ ] En `/dashboard/requests`, vista de personal con solicitudes pendientes y búsqueda por referencia o cliente
- [ ] Cambio de estado con observación obligatoria
- [ ] La fila se actualiza al confirmar, sin recargar
- **Criterio de aceptación:** el cambio aparece de inmediato en el panel y en la vista del cliente.

### [BR-09] Administración y reportes

- **Etiquetas:** Frontend, RF-08, RF-11 · **Sprint:** 5 · **Depende de:** EN-07, EN-08
- [ ] CRUD de productos y clientes en `/dashboard/products` y `/dashboard/customers` (ya enlazadas)
- [ ] Reporte de solicitudes por estado y período
- **Criterio de aceptación:** solo el rol administrador accede; los totales coinciden con la base de datos.

---

## Enderson Estrella · Analista funcional y Backend

### [EN-01] Diagrama de la capa Backend

- **Etiquetas:** Entrega académica, Backend · **Vence:** 17 nov
- **Descripción:** Node.js y Nitro, middleware global (identificador de petición, registro, CSRF),
  funciones de servidor, validación con Zod, servicios y repositorios, registros con pino, y la
  conexión con la base de datos.
- [ ] Recorrido de una petición desde el navegador hasta la consulta SQL y de vuelta
- [ ] Dónde se valida, dónde se autoriza y dónde se registra
- [ ] Qué corre en Vercel (función serverless) y qué en Docker
- **Criterio de aceptación:** cada caja corresponde a un archivo de `src/server`, `src/middleware` o `*.functions.ts`.

### [EN-02] Reglas de negocio e historias de usuario

- **Etiquetas:** Análisis · **Sprint:** 1
- **Descripción:** Documentar con FESA los estados de una solicitud, las transiciones permitidas y qué rol puede hacer cada una.
- [ ] Historias de usuario para RF-01 a RF-11 con criterios de aceptación
- [ ] Tabla de estados y transiciones por rol
- [ ] Entregar al líder para añadirlo a `docs/`
- **Criterio de aceptación:** cada requisito tiene al menos una historia y Oliver puede modelar los estados sin preguntar.

### [EN-03] Autenticación y roles

- **Etiquetas:** Backend, RF-01 · **Sprint:** 2
- **Descripción:** la base ya existe (Better Auth en `src/server/auth/auth.ts`, middleware `authenticated` y `withRole` en `src/middleware/auth.ts`). Queda endurecerla y probarla.
- [x] Inicio y cierre de sesión con contraseña cifrada y cookie de sesión segura
- [x] Función `getSessionUser` y middleware de autorización por rol
- [ ] Pruebas contra Postgres real: credenciales inválidas, rol insuficiente, sesión vencida
- [ ] Función de servidor para que un administrador cambie el rol de un usuario (la usa `/dashboard/users`)
- [ ] Revisar límites de intentos de inicio de sesión para producción
- **Criterio de aceptación:** ninguna función de servidor protegida responde sin sesión válida y rol permitido.

### [EN-04] Detalle de producto y catálogo para clientes

- **Etiquetas:** Backend, RF-02, RF-03 · **Sprint:** 2
- [ ] Función `getProduct` con error tipado "no encontrado"
- [ ] Pruebas del repositorio del catálogo contra PostgreSQL real
- **Criterio de aceptación:** productos inactivos no se devuelven.

### [EN-05] Registro de solicitudes con referencia

- **Etiquetas:** Backend, RF-04, RF-05 · **Sprint:** 3 · **Depende de:** OL-05
- [ ] Función `createRequest` (cotización o pedido) en una transacción
- [ ] Referencia única y legible (por ejemplo `COT-2026-0001`)
- [ ] Guardar nombre y precio de referencia de cada línea al momento del registro
- [ ] Rechazar cantidades no positivas y solicitudes sin productos
- **Criterio de aceptación:** dos solicitudes simultáneas nunca comparten referencia.

### [EN-06] Seguimiento: consulta y cambio de estado con trazabilidad

- **Etiquetas:** Backend, RF-06, RF-07, RF-09, RF-10 · **Sprint:** 4
- [ ] Listado y detalle; el cliente solo accede a los suyos
- [ ] Cambio de estado que valida la transición y escribe el historial (usuario, fecha, observación)
- [ ] Registro estructurado de cada cambio de estado
- **Criterio de aceptación:** una transición no permitida se rechaza y no deja rastro parcial.

### [EN-07] Administración de productos y clientes

- **Etiquetas:** Backend, RF-08 · **Sprint:** 5
- [ ] Crear, editar y desactivar productos y clientes (sin borrado físico)
- **Criterio de aceptación:** solo el rol administrador puede ejecutar estas funciones.

### [EN-08] Reportes comerciales básicos

- **Etiquetas:** Backend, RF-11 · **Sprint:** 5
- [ ] Solicitudes por estado, por período y por cliente
- **Criterio de aceptación:** los totales coinciden con una consulta SQL manual sobre los datos de prueba.

---

## Oliver Leo · Diseño UI/UX y Base de datos

### [OL-01] Diagrama de la capa Base de datos

- **Etiquetas:** Entrega académica, Base de datos · **Vence:** 17 nov
- **Descripción:** PostgreSQL 18, Drizzle ORM, migraciones, Neon en la nube, Docker en local y pgAdmin
  para administración. Incluir el modelo entidad-relación previsto.
- [ ] Entidades y relaciones: usuarios, clientes, categorías, productos, solicitudes, detalle, estados, historial
- [ ] Flujo de una migración: esquema → SQL generado → local → Neon
- [ ] Cómo se conecta la aplicación (pool de conexiones, cadena _pooled_ de Neon)
- **Criterio de aceptación:** las tablas existentes coinciden con `src/server/db/schema.ts`.

### [OL-02] Bocetos de las pantallas principales

- **Etiquetas:** Diseño · **Sprint:** 1
- **Descripción:** Wireframes en Figma, móvil y escritorio, usando solo componentes de shadcn/ui y el tema neutro.
- [ ] Inicio de sesión, detalle de producto, formulario de solicitud
- [ ] Mis solicitudes (lista y detalle con historial)
- [ ] Panel comercial, administración y reportes
- [ ] Estados vacío, cargando y error de cada pantalla
- **Criterio de aceptación:** el líder puede construir cada pantalla sin decisiones de diseño pendientes.

### [OL-03] Usuarios, roles y clientes

- **Etiquetas:** Base de datos, RF-01, RF-08 · **Sprint:** 2
- **Descripción:** `users` (con rol como enumeración), `sessions`, `accounts` y `verifications` ya existen; su forma la fija Better Auth. Falta el cliente.
- [x] Tabla `users` con rol como enumeración y correo único
- [x] Datos de prueba: un usuario por rol
- [ ] Tabla `customers` y relación: un usuario cliente pertenece a un cliente
- **Criterio de aceptación:** la migración aplica en limpio y `pnpm db:seed` se puede repetir.

### [OL-04] Búsqueda eficiente del catálogo

- **Etiquetas:** Base de datos, RF-02 · **Sprint:** 2
- [ ] Índice adecuado para búsqueda por nombre y código
- [ ] Datos de prueba ampliados (al menos 200 productos ficticios)
- **Criterio de aceptación:** la búsqueda usa el índice (verificado con `EXPLAIN`).

### [OL-05] Solicitudes, detalle, estados e historial

- **Etiquetas:** Base de datos, RF-04 a RF-07, RF-10 · **Sprint:** 3 · **Depende de:** EN-02
- [ ] Tablas `requests`, `request_items` y `request_status_history`
- [ ] Restricciones: cantidad mayor que cero, referencia única, claves foráneas
- [ ] El detalle guarda nombre y precio de referencia del momento
- [ ] Historial solo de inserción, con usuario, fecha y observación
- **Criterio de aceptación:** la base rechaza por sí sola una cantidad cero y una referencia repetida.

### [OL-06] Respaldo y recuperación

- **Etiquetas:** Base de datos · **Sprint:** 6
- [ ] Procedimiento de respaldo y restauración en Neon, probado una vez
- [ ] Entregar el procedimiento a Luis para la documentación
- **Criterio de aceptación:** una restauración de prueba recupera los datos.

---

## Luis Margarin · Calidad, documentación y entrega

### [LU-01] Diagrama de la capa Gestión y despliegue

- **Etiquetas:** Entrega académica, Gestión · **Vence:** 17 nov
- **Descripción:** Trello (Scrum), Git y GitHub (ramas, PR, revisión), GitHub Actions (CI), Vercel
  (vista previa y producción), Neon y la imagen Docker.
- [ ] Camino de un cambio: tarjeta → rama → commit → PR → CI → revisión → `main` → despliegue
- [ ] Qué verifica cada paso (hooks locales, CI, revisión del líder)
- [ ] Ambientes: local, vista previa y producción, con su base de datos
- **Criterio de aceptación:** cada paso corresponde a `lefthook.yml`, `.github/workflows/ci.yml` o la configuración de Vercel.

### [LU-02] Plan de pruebas

- **Etiquetas:** Calidad · **Sprint:** 1
- [ ] `docs/testing/test-plan.md`: alcance, ambiente, datos, severidades y criterios de aceptación
- [ ] Casos por requisito RF-01 a RF-11 con pasos y resultado esperado
- **Criterio de aceptación:** cada requisito tiene al menos un caso y cada caso un resultado verificable.

### [LU-03] Despliegue en Vercel y Neon

- **Etiquetas:** Entrega · **Sprint:** 1
- [ ] Proyecto en Vercel conectado al repositorio, con vista previa por PR
- [ ] Base de datos en Neon y `DATABASE_URL` por ambiente
- [ ] Migraciones aplicadas en vista previa y producción
- **Criterio de aceptación:** cada PR muestra un enlace de vista previa funcional con datos de prueba.

### [LU-04] Pruebas de extremo a extremo

- **Etiquetas:** Calidad · **Sprint:** 2
- [ ] Configurar Playwright en `e2e/` y un trabajo de CI que lo ejecute
- [ ] Caso: buscar en el catálogo, filtrar por categoría y paginar
- **Criterio de aceptación:** la suite corre en CI contra una base PostgreSQL real.

### [LU-05] Pruebas del flujo de solicitud y de permisos

- **Etiquetas:** Calidad, RF-01, RF-04, RF-06, RF-10 · **Sprint:** 4
- [ ] Cliente crea una solicitud y obtiene referencia; el comercial cambia el estado; el cliente lo ve
- [ ] Un cliente no puede ver solicitudes ajenas
- [ ] Datos incompletos y cantidades inválidas
- **Criterio de aceptación:** los casos críticos del plan de pruebas están automatizados y en verde.

### [LU-06] Informe de pruebas, guía de uso y cierre

- **Etiquetas:** Documentación · **Sprint:** 6
- [ ] Informe con casos ejecutados, resultados y defectos por severidad
- [ ] Guía de uso por rol con capturas
- [ ] Verificación final: al menos 90 % de casos aprobados y ningún defecto crítico abierto
- **Criterio de aceptación:** el informe permite decidir la aceptación de la entrega.

---

## Pegado rápido en Trello

Trello crea una tarjeta por línea al pegar varias líneas en "Añadir una tarjeta".

```
[EQ-01] Preparar mi entorno de trabajo
[EQ-02] Diagrama de arquitectura de mi capa
[BR-01] Diagrama de la capa Frontend
[BR-02] Validar los diagramas del equipo y entregar la ficha
[BR-03] Repositorio, accesos y tablero
[BR-04] Estructura de la aplicación autenticada
[BR-05] Detalle de producto
[BR-06] Formulario de solicitud de cotización o pedido
[BR-07] Mis solicitudes: lista, estado e historial
[BR-08] Panel comercial de solicitudes
[BR-09] Administración y reportes
[EN-01] Diagrama de la capa Backend
[EN-02] Reglas de negocio e historias de usuario
[EN-03] Autenticación y roles
[EN-04] Detalle de producto y catálogo para clientes
[EN-05] Registro de solicitudes con referencia
[EN-06] Seguimiento: consulta y cambio de estado con trazabilidad
[EN-07] Administración de productos y clientes
[EN-08] Reportes comerciales básicos
[OL-01] Diagrama de la capa Base de datos
[OL-02] Bocetos de las pantallas principales
[OL-03] Usuarios, roles y clientes
[OL-04] Búsqueda eficiente del catálogo
[OL-05] Solicitudes, detalle, estados e historial
[OL-06] Respaldo y recuperación
[LU-01] Diagrama de la capa Gestión y despliegue
[LU-02] Plan de pruebas
[LU-03] Despliegue en Vercel y Neon
[LU-04] Pruebas de extremo a extremo
[LU-05] Pruebas del flujo de solicitud y de permisos
[LU-06] Informe de pruebas, guía de uso y cierre
```
