# Tareas del equipo FESA Digital

Cada bloque `###` es un **issue** del repositorio que se agrega al tablero de GitHub Projects. El
título del bloque es el título del issue; **Asignado**, **Etiquetas**, **Iteración**, **Estimación**
y **Vence** van en sus campos; el resto se pega tal cual como descripción (la lista de casillas queda
como checklist). Cómo montar el tablero: [`entregas/github-projects.md`](entregas/github-projects.md).
Las historias de usuario están en [`backlog.md`](backlog.md).

Cada tarea tiene un solo responsable y solo esa persona (o su asistente de IA) la trabaja. El PR que
la resuelve dice `Closes #<número del issue>`.

**Definición de terminado:** se cumplen los criterios de aceptación, `pnpm check` y `pnpm build`
pasan, el cambio se probó en la app o en el panel, y el líder aprobó el PR.

| Integrante        | Rol                     | Capa                       | Prefijo de rama |
| ----------------- | ----------------------- | -------------------------- | --------------- |
| Brahiam Montero   | Líder del proyecto      | Frontend (app móvil y web) | `brahiam/`      |
| Enderson Estrella | Analista funcional      | Backend (API)              | `enderson/`     |
| Oliver Leo        | Diseño UI/UX            | Base de datos              | `oliver/`       |
| Luis Margarin     | Calidad y documentación | Gestión, calidad y entrega | `luis/`         |

**Calendario** (ajustar si el curso lo cambia): Semanas 3 y 4 (clínica, base de datos y prototipo):
1–15 dic · Sprint 1: 16–29 dic · Sprint 2: 30 dic–12 ene · Sprint 3: 13–26 ene · Sprint 4: 27 ene–9 feb.

---

## Semanas 3 y 4 · Entregas (cierre: martes 15 de diciembre, 23:58)

Lo que se sube a Moodle y quién lo prepara está en [`entregas/semana-3.md`](entregas/semana-3.md) y
[`entregas/semana-4.md`](entregas/semana-4.md). Fecha interna: todo listo para revisión el **13 de
diciembre**; el líder revisa el 14 y entrega el 15.

### [EQ-01] Actualizar mi clon y abrir la app en mi teléfono

- **Asignado:** cada integrante (un issue por persona) · **Etiquetas:** preparación · **Iteración:** Semanas 3-4 · **Vence:** 5 dic
- [ ] `git switch main && git pull` y `pnpm install`
- [ ] Instalar Expo Go en el teléfono (App Store o Google Play)
- [ ] `pnpm db:up`, `pnpm dev --host` y, en otra terminal, `pnpm -F @fesa/mobile start`
- [ ] Escanear el QR e ingresar con `cliente@fesa.test` / `fesa-demo-2026` (sin sesión la app solo
      muestra el ingreso)
- [ ] Buscar en el catálogo, filtrar por categoría, abrir un producto y tocar su foto
- **Criterio de aceptación:** `pnpm check` pasa en mi equipo y veo el catálogo con fotos en mi teléfono.

### [EQ-02] Mis aprendizajes de la clínica técnica (sección 5 de la ficha)

- **Asignado:** cada integrante · **Etiquetas:** entrega académica · **Iteración:** Semanas 3-4 · **Vence:** 12 dic
- **Descripción:** Respuesta personal a las cuatro preguntas de la sección 5 de la ficha, con lo que
  cada quien escuchó en las charlas. Se envía a Luis, que las pega en la ficha.
- [ ] De la charla de arquitectura, ¿qué aprendí?
- [ ] De la charla de buenas prácticas, ¿qué aplicaré en mi código?
- [ ] De los errores comunes, ¿cuál podría afectar al equipo?
- [ ] ¿Qué me llevo de la clínica en general?
- **Criterio de aceptación:** cuatro respuestas propias, de 2 a 4 líneas cada una, enviadas a Luis.

### [LU-01] Ficha de la clínica técnica (Semana 3)

- **Asignado:** Luis · **Etiquetas:** entrega académica, documentación · **Iteración:** Semanas 3-4 · **Vence:** 13 dic
- **Descripción:** Llenar `Ficha_Clinica_Tecnica_Semana_3.docx` con la guía de
  [`entregas/semana-3.md`](entregas/semana-3.md): las secciones 1, 2, 4 y 6 ya tienen el contenido;
  la 3 y la 7 se llenan con lo que diga el experto; la 5 con las respuestas de EQ-02.
- [ ] Secciones 1 y 2 antes de la exposición (sirven de guion de 5 minutos)
- [ ] Sección 3 durante o justo después de la clínica: semáforo, observaciones y recomendaciones textuales
- [ ] Secciones 4 y 6 revisadas contra lo que dijo el experto
- [ ] Sección 5 con las respuestas de los cuatro integrantes
- [ ] Lista de verificación (sección 8) marcada y firmas de todos
- **Criterio de aceptación:** ninguna sección vacía, sin errores de ortografía, revisada por el líder.

### [LU-02] Documento de arquitectura de una página

- **Asignado:** Luis · **Etiquetas:** entrega académica, documentación · **Iteración:** Semanas 3-4 · **Vence:** 13 dic
- **Descripción:** Pasar [`entregas/arquitectura.md`](entregas/arquitectura.md) a Word o PDF de una
  sola página: patrón, diagrama de capas, estructura de carpetas y justificación.
- [ ] Redibujar el diagrama en Draw.io, Miro o Canva (el texto del archivo dice qué va en cada caja)
- [ ] Exportar `EquipoA_Arquitectura_Semana3.pdf`
- **Criterio de aceptación:** cabe en una página y coincide con la carpeta `mobile/` del repositorio.

### [EN-02] Reglas de negocio: estados de una solicitud y transiciones por rol

- **Asignado:** Enderson · **Etiquetas:** análisis · **Iteración:** Semanas 3-4 · **Vence:** 8 dic
- **Descripción:** Oliver lo necesita para modelar la base de datos de la Semana 4.
- [ ] Lista de estados (propuesta: pendiente de revisión, en revisión, cotizada, confirmada, despachada, entregada, cancelada)
- [ ] Tabla de transiciones permitidas y qué rol puede hacer cada una
- [ ] Formato de la referencia (`COT-2026-0001`, `PED-2026-0001`) y si reinicia cada año
- [ ] Entregarlo como PR en `docs/reglas-de-negocio.md` (el líder lo aprueba)
- **Criterio de aceptación:** Oliver puede crear los enumerados y restricciones sin preguntar.

### [OL-01] Montar el tablero en GitHub Projects y cargar el backlog

- **Asignado:** Oliver (`Oliver-UAPA`) · **Etiquetas:** gestión · **Iteración:** Semanas 3-4 · **Vence:** 6 dic
- **Descripción:** Seguir [`entregas/github-projects.md`](entregas/github-projects.md).
- [ ] Campos: Estado, Iteración, Prioridad, Estimación, Vence; etiquetas del archivo
- [ ] Un issue por historia de [`backlog.md`](backlog.md) (etiqueta `historia`)
- [ ] Un issue por tarea de este archivo, asignado a su responsable y enlazado a su historia
- [ ] Vistas: Tablero por estado, Por integrante y Calendario por iteración
- [ ] Captura del tablero para la ficha de la Semana 3
- **Criterio de aceptación:** cada integrante ve sus issues asignados con fecha e iteración.

### [OL-02] Mapeo de historias a entidades y diagrama entidad-relación

- **Asignado:** Oliver · **Etiquetas:** entrega académica, base de datos · **Iteración:** Semanas 3-4 · **Vence:** 10 dic
- **Descripción:** Guía y modelo propuesto en [`entregas/semana-4.md`](entregas/semana-4.md).
- [ ] Tabla historia → entidades → atributos que usa
- [ ] Diagrama ER con atributos principales y cardinalidad (dbdiagram.io, Draw.io o a mano)
- [ ] Exportar `EquipoA_DiagramaER.png` o PDF
- **Criterio de aceptación:** todas las historias de `backlog.md` tienen dónde guardar sus datos.

### [OL-03] Diccionario de datos y verificación de normalización

- **Asignado:** Oliver · **Etiquetas:** entrega académica, base de datos · **Iteración:** Semanas 3-4 · **Vence:** 11 dic
- [ ] Por tabla: columna, tipo, nulo, clave, restricción y descripción
- [ ] 1FN, 2FN y 3FN explicadas con un ejemplo del modelo
- **Criterio de aceptación:** cada columna del script aparece en el diccionario.

### [OL-04] Script de la base de datos con datos de prueba

- **Asignado:** Oliver · **Etiquetas:** entrega académica, base de datos, RF-04 a RF-12 · **Iteración:** Semanas 3-4 · **Vence:** 12 dic
- **Descripción:** Seguir `.claude/skills/change-database/SKILL.md`. El script es la migración que
  genera Drizzle; el seed carga los datos.
- [ ] En `src/server/db/schema.ts`: `customers`, `requests`, `request_items`, `request_status_history`, `push_tokens` y `users.customer_id`
- [ ] Restricciones: cantidad > 0, referencia única, claves foráneas, historial solo de inserción
- [ ] `pnpm db:generate` y leer el SQL generado
- [ ] `scripts/seed.ts`: al menos 3 registros por cada tabla
- [ ] PR con captura de `pnpm db:migrate` y `pnpm db:seed` sin errores
- **Criterio de aceptación:** la base vacía queda creada y poblada con dos comandos, sin errores.

### [BR-01] Prototipo navegable e inventario de pantallas

- **Asignado:** Brahiam · **Etiquetas:** entrega académica, frontend · **Iteración:** Semanas 3-4 · **Vence:** 12 dic
- **Descripción:** La app navega entre Inicio de sesión, Catálogo, Detalle, Foto ampliada, Nueva
  solicitud (formulario), Mis solicitudes y Cuenta, con el sistema de diseño de `DESIGN.md`.
- [x] Al menos tres pantallas con navegación real y un formulario
- [x] Inventario de pantallas, mapa de navegación y componentes reutilizables (en `entregas/semana-4.md`)
- [x] Ícono, ícono adaptable y pantalla de inicio con el logo de FESA
- [ ] Capturas en claro y oscuro de cada pantalla, para la ficha (a Luis)
- **Criterio de aceptación:** la app compila y abre en Expo Go sin errores.

### [LU-03] APK del prototipo

- **Asignado:** Luis · **Etiquetas:** entrega · **Iteración:** Semanas 3-4 · **Vence:** 14 dic
- **Descripción:** El perfil `preview` de `mobile/eas.json` ya produce un APK.
- [ ] Crear una cuenta gratuita en expo.dev; dentro de `mobile/`: `pnpm dlx eas-cli@27.11.0 login`
- [ ] `pnpm dlx eas-cli@27.11.0 build -p android --profile preview`, con `EXPO_PUBLIC_API_URL` apuntando al servidor público (LU-05). Si aún no existe, se entrega el enlace al repositorio con las instrucciones de Expo Go
- [ ] Si EAS pide cambiar `eas.json`, describir el cambio a Brahiam (es su carpeta)
- [ ] Probar el APK en un teléfono Android y subir el enlace o archivo a Moodle
- **Criterio de aceptación:** el APK instala y abre el catálogo.

### [LU-04] Ficha de base de datos y prototipo (Semana 4)

- **Asignado:** Luis · **Etiquetas:** entrega académica, documentación · **Iteración:** Semanas 3-4 · **Vence:** 13 dic
- **Descripción:** Armar `Ficha_BD_Prototipo_Semana_4.docx` con lo que entregan Oliver (OL-02 a
  OL-04) y Brahiam (BR-01), según [`entregas/semana-4.md`](entregas/semana-4.md).
- [ ] Validación cruzada: cada pantalla usa tablas que existen y cada tabla tiene una pantalla
- [ ] Lista de verificación marcada y firmas de todos
- **Criterio de aceptación:** todas las secciones completas y revisadas por el líder el 14 dic.

### [BR-02] Revisar y entregar en Moodle

- **Asignado:** Brahiam · **Etiquetas:** entrega académica, gestión · **Iteración:** Semanas 3-4 · **Vence:** 15 dic
- [ ] Revisar fichas, ER, script, APK y arquitectura contra el repositorio
- [ ] Integrar los PR y comprobar que `main` está en verde
- [ ] Subir los entregables de las Semanas 3 y 4 con el enlace al repositorio
- **Criterio de aceptación:** todo entregado antes del 15 dic, 23:58.

---

## Sprint 1 · 16–29 dic · Pedir desde el teléfono (HU-05, HU-06, HU-07)

### [EN-03] API: detalle de producto

- **Asignado:** Enderson · **Etiquetas:** backend, HU-05 · **Iteración:** Sprint 1 · **Estimación:** 2
- **Descripción:** La app ya llama `GET /api/v1/products/:id` (`mobile/src/features/catalog/data/catalog.api.ts`). Copiar la forma de `src/routes/api/v1/products.ts`.
- [ ] Función `findProduct` en `src/server/catalog/catalog.repository.ts` (solo productos activos)
- [ ] Ruta `src/routes/api/v1/products.$productId.ts`; 404 si no existe
- [ ] Pruebas contra PostgreSQL real
- **Criterio de aceptación:** la respuesta cumple `productSummarySchema`; un id inactivo da 404.

### [EN-04] API: registrar una solicitud con referencia

- **Asignado:** Enderson · **Etiquetas:** backend, HU-06, HU-07 · **Iteración:** Sprint 1 · **Estimación:** 5 · **Depende de:** OL-04, EN-02
- **Descripción:** El contrato ya existe: `createRequestSchema` y `createdRequestSchema` en `src/features/requests/requests.schema.ts`. La app ya envía `POST /api/v1/requests`.
- [ ] Ayudante para rutas API: leer la sesión con `auth.api.getSession({ headers: request.headers })`, 401 sin sesión y 403 sin rol (`src/middleware/auth.ts`)
- [ ] Servicio en una transacción: referencia única, guardar nombre y precio de cada línea, historial inicial
- [ ] Ruta `POST /api/v1/requests` que valida con `createRequestSchema` y responde `createdRequestSchema`
- [ ] Registro estructurado de cada solicitud creada (sin datos del cliente)
- **Criterio de aceptación:** dos solicitudes simultáneas nunca comparten referencia; sin sesión responde 401.

### [BR-03] App: solicitud con varios productos

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-05, HU-06, HU-07 · **Iteración:** Sprint 1 · **Estimación:** 5
- [ ] Lista de la solicitud: agregar desde el detalle, cambiar cantidad, quitar
- [ ] Confirmación con referencia, fecha y estado
- [ ] Pruebas del dominio (`request-form.ts`)
- **Criterio de aceptación:** con EN-04 integrado, una solicitud enviada desde el teléfono aparece en la base.

### [LU-05] Servidor público de pruebas (Vercel + Neon)

- **Asignado:** Luis · **Etiquetas:** entrega · **Iteración:** Sprint 1 · **Estimación:** 3
- [ ] Proyecto en Vercel conectado al repositorio y base en Neon con migraciones y seed
- [ ] `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `DATABASE_URL` y almacenamiento de imágenes por ambiente
- **Criterio de aceptación:** el APK con `EXPO_PUBLIC_API_URL` apuntando ahí muestra el catálogo.

### [LU-06] Plan de pruebas de la app y flujos automáticos

- **Asignado:** Luis · **Etiquetas:** calidad · **Iteración:** Sprint 1 · **Estimación:** 3
- [ ] `docs/testing/test-plan.md`: casos por historia HU-01 a HU-15 con pasos y resultado esperado
- [ ] Flujos de [Maestro](https://maestro.dev) en `mobile/.maestro/`: buscar en el catálogo e iniciar sesión
- **Criterio de aceptación:** cada historia tiene al menos un caso verificable.

---

## Sprint 2 · 30 dic–12 ene · Seguir y atender (HU-08, HU-09, HU-11, HU-12)

### [EN-05] API: mis solicitudes y su historial

- **Asignado:** Enderson · **Etiquetas:** backend, HU-08, HU-09 · **Iteración:** Sprint 2 · **Estimación:** 3
- [ ] Contratos de lista y detalle en `requests.schema.ts`
- [ ] `GET /api/v1/requests` (filtro por estado) y `GET /api/v1/requests/:id` con historial
- **Criterio de aceptación:** un cliente nunca recibe solicitudes de otra empresa (probado).

### [EN-06] Cambio de estado con trazabilidad

- **Asignado:** Enderson · **Etiquetas:** backend, HU-11, HU-12 · **Iteración:** Sprint 2 · **Estimación:** 5
- [ ] Funciones de servidor para el panel: pendientes con búsqueda y cambio de estado con `withRole('sales', 'admin')`
- [ ] Validar la transición según EN-02 y escribir el historial en la misma transacción
- **Criterio de aceptación:** una transición no permitida se rechaza y no deja rastro parcial.

### [BR-04] App: mis solicitudes y detalle con historial

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-08, HU-09 · **Iteración:** Sprint 2 · **Estimación:** 3
- [ ] Pestaña Solicitudes con filtro por estado y estados en texto
- [ ] Detalle con línea de tiempo del historial
- **Criterio de aceptación:** el historial coincide con los cambios registrados.

### [BR-05] Panel web: solicitudes para ventas

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-11, HU-12 · **Iteración:** Sprint 2 · **Estimación:** 5
- [ ] `/dashboard/requests`: pendientes, búsqueda por referencia o cliente
- [ ] Cambio de estado con observación obligatoria; la fila se actualiza sin recargar
- **Criterio de aceptación:** el cambio se ve de inmediato en el panel y en la app.

### [LU-07] Pruebas del flujo completo y de permisos

- **Asignado:** Luis · **Etiquetas:** calidad · **Iteración:** Sprint 2 · **Estimación:** 3
- [ ] El cliente solicita en la app, ventas cambia el estado en la web, el cliente lo ve
- [ ] Un cliente no puede ver solicitudes ajenas; cantidades inválidas se rechazan
- **Criterio de aceptación:** los casos críticos del plan están automatizados y en verde.

---

## Sprint 3 · 13–26 ene · Avisos y administración (HU-02, HU-03, HU-10, HU-13, HU-14)

### [EN-07] Notificaciones push al cambiar el estado

- **Asignado:** Enderson · **Etiquetas:** backend, HU-10 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] `POST /api/v1/push-tokens` guarda el token del dispositivo del usuario
- [ ] Al cambiar el estado, enviar el aviso con el servicio de Expo Push al cliente de esa solicitud
- **Criterio de aceptación:** el aviso llega solo a los dispositivos del cliente correcto.

### [BR-06] App: permiso de avisos, apertura desde el aviso y registro

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-02, HU-10 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] Pedir permiso después del primer envío, con una explicación previa
- [ ] Tocar el aviso abre la solicitud; registro de cuenta desde la app
- **Criterio de aceptación:** sin permiso la app funciona igual.

### [EN-08] Roles, productos y clientes

- **Asignado:** Enderson · **Etiquetas:** backend, HU-03, HU-13, HU-14 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] Cambiar rol, crear/editar/desactivar productos y clientes, vincular usuarios; todo con `withRole('admin')`
- **Criterio de aceptación:** solo un administrador puede ejecutarlas (probado).

### [BR-07] Panel web: administración

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-03, HU-13, HU-14 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] `/dashboard/users`, `/dashboard/products` y `/dashboard/customers`
- **Criterio de aceptación:** cada formulario valida con el contrato compartido y muestra el error junto al campo.

### [OL-05] Búsqueda eficiente y datos ampliados

- **Asignado:** Oliver · **Etiquetas:** base de datos, HU-04 · **Iteración:** Sprint 3 · **Estimación:** 3
- [ ] Índice para búsqueda por nombre y código, verificado con `EXPLAIN`
- [ ] Al menos 200 productos ficticios en el seed
- **Criterio de aceptación:** la búsqueda usa el índice.

---

## Sprint 4 · 27 ene–9 feb · Reportes y cierre (HU-15)

### [EN-09] Reportes comerciales

- **Asignado:** Enderson · **Etiquetas:** backend, HU-15 · **Iteración:** Sprint 4 · **Estimación:** 3
- [ ] Solicitudes por estado, por período y por cliente
- **Criterio de aceptación:** los totales coinciden con una consulta SQL manual.

### [BR-08] Panel web: reportes

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-15 · **Iteración:** Sprint 4 · **Estimación:** 3
- [ ] `/dashboard/reports` con filtros de período y totales por estado
- **Criterio de aceptación:** solo administradores acceden.

### [OL-06] Respaldo y recuperación

- **Asignado:** Oliver · **Etiquetas:** base de datos · **Iteración:** Sprint 4 · **Estimación:** 2
- [ ] Procedimiento de respaldo y restauración en Neon, probado una vez y entregado a Luis
- **Criterio de aceptación:** una restauración de prueba recupera los datos.

### [LU-08] Informe de pruebas, guía de uso y APK final

- **Asignado:** Luis · **Etiquetas:** documentación, entrega · **Iteración:** Sprint 4 · **Estimación:** 5
- [ ] Informe con casos ejecutados, resultados y defectos por severidad
- [ ] Guía de uso por rol con capturas (app y panel) y APK final
- **Criterio de aceptación:** al menos 90 % de casos aprobados y ningún defecto crítico abierto.
