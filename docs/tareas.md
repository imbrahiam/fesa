# Tareas del equipo FESA Digital

Cada bloque `###` es un **issue** del repositorio que se agrega al tablero de GitHub Projects. El
título del bloque es el título del issue; **Asignado**, **Etiquetas**, **Iteración**, **Estimación**
y **Vence** van en sus campos; el resto se pega tal cual como descripción (la lista de casillas queda
como checklist). Cómo montar el tablero: [`entregas/github-projects.md`](entregas/github-projects.md).
Las historias de usuario están en [`backlog.md`](backlog.md).
Qué tarea espera a cuál, y qué se puede hacer ya: [`dependencias.md`](dependencias.md).

Cada tarea tiene un solo responsable y solo esa persona (o su asistente de IA) la trabaja. El PR que
la resuelve dice `Closes #<número del issue>`.

**Definición de terminado:** se cumplen los criterios de aceptación, `pnpm check` y `pnpm build`
pasan, el cambio se probó en la app o en el panel, y el líder aprobó el PR.

**Para los asistentes de IA.** Las tareas de código traen un bloque **Para el agente** con lo que
hay que leer, los archivos que se crean o cambian, las pruebas y cuándo está lista. Los nombres,
contratos, permisos y estados están en [`especificacion.md`](especificacion.md) (las secciones se
citan como §2, §4…). Si la tarjeta, la especificación y el código no alcanzan para decidir algo, el
agente se detiene y pregunta; no inventa. Si la tarea depende de otra que no está en `main`, lo dice
y se detiene, salvo que la tarjeta indique cómo seguir.

| Integrante        | Rol                     | Capa                       | Prefijo de rama |
| ----------------- | ----------------------- | -------------------------- | --------------- |
| Brahiam Montero   | Líder del proyecto      | Frontend (app móvil y web) | `brahiam/`      |
| Enderson Estrella | Analista funcional      | Backend (API)              | `enderson/`     |
| Oliver Leo        | Diseño UI/UX            | Base de datos              | `oliver/`       |
| Luis Margarin     | Calidad y documentación | Gestión, calidad y entrega | `luis/`         |

**Calendario** (ajustado el 9 dic a las fechas de Moodle): Semanas 3 y 4: 1–15 dic · Semanas 5 y 6
(primer incremento y beta): 9–18 dic, con el Sprint 1 y la mitad del Sprint 2 adelantados (ver abajo)
· Sprint 3: 13–26 ene · Sprint 4: 27 ene–9 feb.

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
- **Para el agente:**
  - **Lee:** `especificacion.md` §1, §2 y §3 (propuesta de partida), `backlog.md` (HU-06 a HU-12).
  - **Archivos:** solo `docs/reglas-de-negocio.md` (los documentos son del líder: se entrega como PR
    para que él lo apruebe). Secciones: estados con su texto, tabla de transiciones con rol y
    condición, observación obligatoria, formato y reinicio de la referencia, cancelación por el
    cliente.
  - **Listo cuando:** cada decisión que difiera de §2 o §3 está marcada y explicada, y el PR pide
    actualizar `especificacion.md` para que coincidan.
  - **Fuera de alcance:** código, esquema de base de datos.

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
- **Para el agente:**
  - **Lee:** `.claude/skills/change-database/SKILL.md`; el diccionario de `entregas/semana-4.md` §3
    (columna por columna: tipo, nulo, clave, restricción); `especificacion.md` §2 (enum
    `request_status`) y §3 (referencia).
  - **Archivos:** `src/server/db/schema.ts` (enums `request_type`, `request_status`,
    `push_platform`; tablas `customers`, `requests`, `request_items`, `request_status_history`,
    `push_tokens`; columna `users.customerId`), la migración que genera `pnpm db:generate` en
    `drizzle/`, y `scripts/seed.ts`.
  - **Restricciones exactas:** `customers.tax_id` único y solo 9 u 11 dígitos; `requests.reference`
    único; `requests.comment` y `request_status_history.note` de 500 caracteres como máximo;
    `request_items` con `quantity > 0 AND quantity <= 100000`, `reference_price >= 0` y único
    `(request_id, product_id)`; índices en `requests.customer_id`, `requests.status` y
    `request_status_history.request_id`; `ON DELETE CASCADE` solo donde lo dice el diccionario.
  - **Seed:** sin datos reales; 3 empresas, `cliente@fesa.test` vinculado a la primera, 3
    solicitudes (2 cotizaciones y 1 pedido) con líneas e historial coherente con §2, y 3 tokens
    `ExponentPushToken[demo-…]`. Debe poder correr dos veces sin duplicar (como el seed actual).
  - **Pruebas:** `pnpm db:up && pnpm db:migrate && pnpm db:seed` dos veces sin error; consulta de
    conteo de las 11 tablas (≥ 3 filas cada una) pegada en el PR.
  - **Fuera de alcance:** repositorios y rutas (son de Enderson); no editar migraciones ya aplicadas.

### [BR-01] Prototipo navegable e inventario de pantallas

- **Asignado:** Brahiam · **Etiquetas:** entrega académica, frontend · **Iteración:** Semanas 3-4 · **Vence:** 12 dic
- **Descripción:** La app navega entre Inicio de sesión, Catálogo, Detalle, Foto ampliada, Nueva
  solicitud (formulario), Mis solicitudes y Cuenta, con el sistema de diseño de `DESIGN.md`.
- [x] Al menos tres pantallas con navegación real y un formulario
- [x] Inventario de pantallas, mapa de navegación y componentes reutilizables (en `entregas/semana-4.md`)
- [x] Ícono, ícono adaptable y pantalla de inicio con el logo de FESA
- [x] Capturas de las cuatro pantallas de la ficha, tomadas del APK (9 dic)
- **Criterio de aceptación:** la app compila y abre en Expo Go sin errores.
- **Para el agente:** solo queda la casilla de capturas. Siete pantallas (`entregas/semana-4.md` §8)
  en claro y oscuro, tomadas en el simulador o en Expo Go con la sesión de `cliente@fesa.test`, con
  nombre `EquipoA_<pantalla>_<claro|oscuro>.png`, fuera del repositorio (se envían a Luis).

### [LU-03] APK del prototipo

- **Asignado:** Luis · **Etiquetas:** entrega · **Iteración:** Semanas 3-4 · **Vence:** 14 dic
- **Estado (9 dic):** hecha por Brahiam. `EquipoA_Prototipo_FESA.apk` apunta al servidor público
  `https://fesa.brahiam.com` (LU-05) y abre el catálogo con fotos.

### [LU-04] Ficha de base de datos y prototipo (Semana 4)

- **Asignado:** Luis · **Etiquetas:** entrega académica, documentación · **Iteración:** Semanas 3-4 · **Vence:** 13 dic
- **Descripción:** Armar `Ficha_BD_Prototipo_Semana_4.docx` con lo que entregan Oliver (OL-02 a
  OL-04) y Brahiam (BR-01), según [`entregas/semana-4.md`](entregas/semana-4.md).
- **Estado (9 dic):** hecha por Brahiam; la ficha está completa, con capturas y firmas.
- [x] Validación cruzada: cada pantalla usa tablas que existen y cada tabla tiene una pantalla
- [x] Lista de verificación marcada y firmas de todos
- **Criterio de aceptación:** todas las secciones completas y revisadas por el líder el 14 dic.

### [BR-02] Revisar y entregar en Moodle

- **Asignado:** Brahiam · **Etiquetas:** entrega académica, gestión · **Iteración:** Semanas 3-4 · **Vence:** 15 dic
- [ ] Revisar fichas, ER, script, APK y arquitectura contra el repositorio
- [ ] Integrar los PR y comprobar que `main` está en verde
- [ ] Subir los entregables de las Semanas 3 y 4 con el enlace al repositorio
- **Criterio de aceptación:** todo entregado antes del 15 dic, 23:58.

---

## Semanas 5 y 6 · Primer incremento y beta (cierres: 16 y 18 de diciembre)

Qué se entrega y de dónde sale cada sección: [`entregas/semana-5.md`](entregas/semana-5.md) y
[`entregas/semana-6.md`](entregas/semana-6.md). **Las fichas e informes los llena el asistente del
líder** a partir del repositorio; a cada uno le toca solo esto:

1. Cerrar sus tarjetas con un PR integrado en `main`, en la fecha de la tabla.
2. Llenar en cada PR el bloque **Bitácora** de la plantilla (EQ-04).
3. Enviar a Brahiam su autoevaluación y coevaluación (EQ-03).

Las tarjetas de código ya existen más abajo; aquí solo se adelanta su fecha. Una tarjeta está
**terminada** cuando su PR está integrado en `main` con CI en verde y se cumple su criterio de
aceptación.

| Fecha  | Oliver | Enderson | Brahiam                  | Luis         |
| ------ | ------ | -------- | ------------------------ | ------------ |
| 10 dic | OL-04  | EN-02    |                          |              |
| 11 dic |        | EN-03    |                          | LU-09, LU-13 |
| 12 dic |        | EN-04    |                          |              |
| 13 dic |        | EN-05    | BR-03                    |              |
| 14 dic |        | EN-06    | BR-04                    | LU-06        |
| 15 dic |        |          | BR-05, APK beta          | LU-12, EQ-03 |
| 16 dic |        |          | BR-09 (entrega Semana 6) |              |
| 17 dic |        |          |                          | LU-10, LU-11 |
| 18 dic |        |          | BR-09 (entrega Semana 5) |              |

**OL-04 es lo primero:** sin las tablas nuevas en `main`, Enderson no puede empezar EN-04.

### [EQ-03] Autoevaluación individual y coevaluación del equipo (Semana 6)

- **Asignado:** cada integrante · **Etiquetas:** entrega académica · **Vence:** 15 dic
- [ ] Qué hice esta semana (tarjetas y PR), qué me costó y qué haría distinto (3 a 5 líneas)
- [ ] Nota de 1 a 5 para cada compañero en aporte, cumplimiento de fechas y comunicación, con una
      frase que la justifique
- [ ] Un riesgo que veo para la defensa
- **Criterio de aceptación:** las tres partes enviadas a Brahiam por WhatsApp antes del 15 dic a las 20:00.

### [EQ-04] Bitácora en cada PR

- **Asignado:** cada integrante · **Etiquetas:** entrega académica · **Vence:** en cada PR del 9 al 18 dic
- [ ] Llenar el bloque **Bitácora** de la plantilla del PR: fecha y hora, cambios, problemas
      encontrados y cómo se resolvieron, decisiones y lo que queda pendiente
- **Criterio de aceptación:** ningún PR de estas semanas se integra con el bloque vacío.

### [LU-12] Probar la beta en un teléfono real

- **Asignado:** Luis · **Etiquetas:** calidad · **Vence:** 15 dic · **Depende de:** el APK beta que
  genera Brahiam con BR-03 integrado
- [ ] Instalar el APK en un teléfono Android real, con datos móviles (fuera del Wi-Fi de la casa)
- [ ] Recorrer los casos del plan de pruebas (LU-06) con `cliente@fesa.test` / `fesa-demo-2026`
- [ ] Un issue con etiqueta `bug` por cada error, con severidad (crítico, medio o menor) y pasos
- **Criterio de aceptación:** cada caso del plan tiene resultado (pasa o issue abierto) y Brahiam
  recibe el resumen antes del 15 dic a las 20:00.

### [LU-13] Arreglar el Dockerfile para el workspace con la app móvil

- **Asignado:** Luis · **Etiquetas:** entrega · **Vence:** 11 dic
- **Descripción:** `docker build .` falla con `ERR_PNPM_OUTDATED_LOCKFILE`: el `Dockerfile` copia
  `package.json`, `pnpm-lock.yaml` y `pnpm-workspace.yaml`, pero no `mobile/package.json`, y el
  lockfile incluye ese paquete. El servidor público usa hoy una copia corregida fuera del repo.
- [ ] Agregar `COPY mobile/package.json mobile/` antes de `pnpm install`
- **Criterio de aceptación:** `docker compose --profile app up --build` levanta la app sin errores.

### [LU-10] Revisión por pares con otro equipo (Semana 5)

- **Asignado:** Luis · **Etiquetas:** entrega académica, calidad · **Vence:** 17 dic
- [ ] Acordar con otro equipo del curso un intercambio: ellos prueban nuestro APK y nosotros el suyo
- [ ] Un issue por error que nos reporten, con etiquetas `revisión-pares` y `bug`, y severidad
      (crítico, medio o menor) en el título
- [ ] Un comentario en el issue del tablero con los errores que les reportamos a ellos (resumen)
- **Criterio de aceptación:** existe al menos un issue `revisión-pares` con el nombre del equipo,
  la fecha y la severidad; los críticos quedan asignados a su responsable.

### [LU-11] Notas de la clínica de proyectos (Semana 6)

- **Asignado:** Luis · **Etiquetas:** entrega académica · **Vence:** el día de la clínica
- [ ] Observaciones y recomendaciones del docente o experto, textuales
- [ ] Semáforo o calificación que nos den, si la hay
- **Criterio de aceptación:** las notas enviadas a Brahiam el mismo día de la clínica.

### [BR-09] Fichas de las Semanas 5 y 6, informe técnico y entrega

- **Asignado:** Brahiam · **Etiquetas:** entrega académica · **Vence:** 16 y 18 dic
- [x] Bajar `Ficha_Version_Beta_Semana_6.docx` de Moodle
- [ ] Llenar las fichas y el informe técnico según `entregas/semana-5.md` y `entregas/semana-6.md`
- [ ] README al día con la beta y cómo instalarla
- [ ] Subir todo a Moodle con el enlace al repositorio
- **Criterio de aceptación:** Semana 6 entregada antes del 16 dic y Semana 5 antes del 18 dic, a las 23:58.

---

## Sprint 1 · 16–29 dic · Pedir desde el teléfono (HU-05, HU-06, HU-07)

### [EN-03] API: detalle de producto

- **Asignado:** Enderson · **Etiquetas:** backend, HU-05 · **Iteración:** Sprint 1 · **Estimación:** 2
- **Descripción:** La app ya llama `GET /api/v1/products/:id` (`mobile/src/features/catalog/data/catalog.api.ts`). Copiar la forma de `src/routes/api/v1/products.ts`.
- [ ] Función `findProduct` en `src/server/catalog/catalog.repository.ts` (solo productos activos)
- [ ] Ruta `src/routes/api/v1/products.$productId.ts`; 404 si no existe
- [ ] Pruebas contra PostgreSQL real
- **Criterio de aceptación:** la respuesta cumple `productSummarySchema`; un id inactivo da 404.
- **Para el agente:**
  - **Lee:** `.claude/skills/add-server-function/SKILL.md`, `especificacion.md` §4 (errores y tabla
    de rutas), `src/server/catalog/catalog.repository.ts` (reutiliza su `select` y el mapeo de
    `imageUrl`; extrae una función común en lugar de copiarlo).
  - **Archivos:** `src/server/catalog/catalog.repository.ts` (`findProduct(id)` que devuelve
    `ProductSummary | undefined`), `src/routes/api/v1/products.$productId.ts`,
    `src/server/catalog/catalog.repository.db.test.ts`.
  - **Comportamiento:** `id` no entero o ≤ 0 → 400 `invalid_input`; inexistente o `active = false` →
    404 `not_found`; si existe → 200 con `productSummarySchema`. Ruta pública, sin sesión.
  - **Pruebas:** activo devuelve el producto; inactivo 404; inexistente 404; id `abc` 400.
  - **Listo cuando:** en la app, el detalle de un producto abre aunque no se haya pasado por la lista
    (abrir `/product/1` directo).
  - **Fuera de alcance:** cambiar la app (`fetchProduct` ya llama esta ruta).

### [EN-04] API: registrar una solicitud con referencia

- **Asignado:** Enderson · **Etiquetas:** backend, HU-06, HU-07 · **Iteración:** Sprint 1 · **Estimación:** 5 · **Depende de:** OL-04, EN-02
- **Descripción:** El contrato ya existe: `createRequestSchema` y `createdRequestSchema` en `src/features/requests/requests.schema.ts`. La app ya envía `POST /api/v1/requests`.
- [ ] Ayudante para rutas API: leer la sesión con `auth.api.getSession({ headers: request.headers })`, 401 sin sesión y 403 sin rol (`src/middleware/auth.ts`)
- [ ] Servicio en una transacción: referencia única, guardar nombre y precio de cada línea, historial inicial
- [ ] Ruta `POST /api/v1/requests` que valida con `createRequestSchema` y responde `createdRequestSchema`
- [ ] Registro estructurado de cada solicitud creada (sin datos del cliente)
- **Criterio de aceptación:** dos solicitudes simultáneas nunca comparten referencia; sin sesión responde 401.
- **Para el agente:**
  - **Lee:** `.claude/skills/add-server-function/SKILL.md`, `especificacion.md` §1, §2 (historial
    inicial), §3 (referencia) y §4 (sesión en rutas API, errores).
  - **Archivos:** `src/server/auth/api-session.ts` (`requireApiUser`),
    `src/features/requests/request-reference.ts` y su `.test.ts` (`formatReference`),
    `src/server/requests/requests.service.ts` (`createRequest(user, input)` en una transacción:
    referencia con bloqueo consultivo, `requests`, `request_items` con `product_name` y
    `reference_price` copiados del producto, historial `null → pending`),
    `src/routes/api/v1/requests.ts` (`POST`), `src/server/requests/requests.service.db.test.ts`.
  - **Comportamiento:** sin sesión 401; rol distinto de `customer` o sin `customer_id` 403; entrada
    inválida 400; algún producto inexistente o inactivo 422 `product_unavailable` sin guardar nada;
    éxito 201 con `createdRequestSchema`. Log `info` con `requestId`, `reference` e `itemCount`.
  - **Pruebas:** las cinco respuestas anteriores; 10 creaciones en paralelo dan 10 referencias
    distintas y consecutivas; el historial inicial existe; un 422 no deja filas.
  - **Depende de:** OL-04 (tablas). Sin ellas en `main`, detente. Las pruebas `*.db.test.ts` corren
    en CI cuando LU-09 está integrado; antes, pega en el PR su salida local.
  - **Fuera de alcance:** listar solicitudes (EN-05), cambiar estado (EN-06), la app.

### [BR-03] App: solicitud con varios productos

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-05, HU-06, HU-07 · **Iteración:** Sprint 1 · **Estimación:** 5
- [ ] Lista de la solicitud: agregar desde el detalle, cambiar cantidad, quitar
- [ ] Confirmación con referencia, fecha y estado
- [ ] Pruebas del dominio (`request-form.ts`)
- **Criterio de aceptación:** con EN-04 integrado, una solicitud enviada desde el teléfono aparece en la base.
- **Para el agente:**
  - **Lee:** `.claude/skills/build-mobile-screen/SKILL.md`, `especificacion.md` §6 (borrador y sus
    reglas), `DESIGN.md`, la pantalla actual `features/requests/presentation/new-request-screen.tsx`.
  - **Archivos:** `mobile/src/features/requests/domain/request-draft.ts` y su `.test.ts`
    (reductor: `add`, `setQuantity`, `remove`, `clear`; convierte a `CreateRequestInput`),
    `mobile/src/features/requests/data/request-draft-provider.tsx` (montado en `app/_layout.tsx`),
    botón «Agregar a la solicitud» en el detalle de producto, `new-request-screen.tsx` con varias
    líneas (`QuantityField`, quitar línea, comentario, tipo), `mobile/src/app/requests/created.tsx`.
    Textos nuevos en `messages/es.json`.
  - **Comportamiento:** el envío usa `createRequest` (ya existe); al éxito vacía el borrador, invalida
    `['requests']` y navega a la confirmación con referencia, fecha y estado en texto; al fallo
    conserva todo y muestra el error junto al botón.
  - **Pruebas:** reductor (las cuatro reglas de §6) y conversión al contrato; en la app, flujo
    completo con EN-04 corriendo localmente.
  - **Fuera de alcance:** la API; avisos push.

### [LU-05] Servidor público de pruebas

- **Estado (9 dic):** hecha por Brahiam en su VPS, no en Vercel + Neon: `https://fesa.brahiam.com`,
  con Postgres, almacenamiento de fotos y el seed cargado. El texto de abajo queda como referencia.

- **Asignado:** Luis · **Etiquetas:** entrega · **Iteración:** Sprint 1 · **Estimación:** 3
- [ ] Proyecto en Vercel conectado al repositorio y base en Neon con migraciones y seed
- [ ] `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `DATABASE_URL` y almacenamiento de imágenes por ambiente
- **Criterio de aceptación:** el APK con `EXPO_PUBLIC_API_URL` apuntando ahí muestra el catálogo.
- **Para el agente:** esta tarea la ejecuta Luis en las consolas de Vercel y Neon; el agente solo
  explica pasos y revisa la configuración. AGENTS.md prohíbe que el agente despliegue o use
  credenciales reales. Variables necesarias: las de `.env.example`. Si hace falta cambiar código
  (por ejemplo, un ajuste de Nitro para Vercel), se describe a su dueño en lugar de hacerlo.

### [LU-09] Postgres en la integración continua

- **Asignado:** Luis · **Etiquetas:** calidad · **Iteración:** Sprint 1 · **Estimación:** 2 · **Vence:** antes de que EN-03 abra su PR
- **Descripción:** las pruebas `*.db.test.ts` (`especificacion.md` §9) necesitan una base real en CI.
- [ ] En `.github/workflows/ci.yml`: servicio `postgres:18` con usuario, clave y base `fesa`,
      puerto 5437 y `healthcheck`; `DATABASE_URL` igual a la de `.env.example`
- [ ] `pnpm db:migrate` y `pnpm db:seed` antes de `pnpm check` (el seed necesita el bucket: si no
      está, agregar el servicio de almacenamiento de `compose.yaml` o una variable que omita las fotos,
      acordándolo con Oliver)
- **Criterio de aceptación:** un PR con una prueba `*.db.test.ts` pasa en CI.
- **Para el agente:** solo `.github/workflows/ci.yml` (y `compose.yaml` si hace falta). No tocar
  `scripts/`; si el seed necesita un cambio, se le describe a Oliver.

### [LU-06] Plan de pruebas de la app y flujos automáticos

- **Asignado:** Luis · **Etiquetas:** calidad · **Iteración:** Sprint 1 · **Estimación:** 3
- [ ] `docs/testing/test-plan.md`: casos por historia HU-01 a HU-15 con pasos y resultado esperado
- [ ] Flujos de [Maestro](https://maestro.dev) en `mobile/.maestro/`: buscar en el catálogo e iniciar sesión
- **Criterio de aceptación:** cada historia tiene al menos un caso verificable.
- **Para el agente:**
  - **Lee:** `backlog.md` (criterios de aceptación de cada HU), `especificacion.md` §1 y §2,
    la documentación vigente de Maestro.
  - **Archivos:** `docs/testing/test-plan.md` (tabla: ID `CP-<HU>-<n>`, historia, precondición,
    pasos, resultado esperado, tipo manual o automático, archivo de la prueba);
    `mobile/.maestro/sign-in.yaml` y `mobile/.maestro/catalog-search.yaml`, que ubican los
    elementos por sus textos visibles (`messages/es.json`). La app aún no tiene `testID`; si un
    elemento no tiene texto (un icono), se pide a Brahiam que le agregue uno.
  - **Listo cuando:** `maestro test mobile/.maestro` pasa en el simulador o emulador con el servidor
    local, y cada criterio de aceptación del backlog aparece en algún caso.

---

## Sprint 2 · 30 dic–12 ene · Seguir y atender (HU-08, HU-09, HU-11, HU-12)

### [EN-05] API: mis solicitudes y su historial

- **Asignado:** Enderson · **Etiquetas:** backend, HU-08, HU-09 · **Iteración:** Sprint 2 · **Estimación:** 3
- [ ] Contratos de lista y detalle en `requests.schema.ts`
- [ ] `GET /api/v1/requests` (filtro por estado) y `GET /api/v1/requests/:id` con historial
- **Criterio de aceptación:** un cliente nunca recibe solicitudes de otra empresa (probado).
- **Para el agente:**
  - **Lee:** `especificacion.md` §4 (esquemas `requestStatuses`, `requestListSearchSchema`,
    `requestSummarySchema`, `requestPageSchema`, `requestDetailSchema`) y §1.
  - **Archivos:** los esquemas en `src/features/requests/requests.schema.ts` (con pruebas en
    `requests.schema.test.ts`), `src/server/requests/requests.repository.ts`
    (`listCustomerRequests(customerId, search)`, `findCustomerRequest(customerId, id)`),
    `src/routes/api/v1/requests.ts` (`GET`, junto al `POST` de EN-04),
    `src/routes/api/v1/requests.$requestId.ts`, `src/server/requests/requests.repository.db.test.ts`.
  - **Comportamiento:** solo rol `customer` con `customer_id`; 20 por página, más reciente primero;
    `itemCount` contado en SQL; historial en orden cronológico con el nombre de quien cambió; una
    solicitud de otra empresa o inexistente → 404.
  - **Pruebas:** dos empresas con solicitudes; cada cliente ve solo las suyas en lista y detalle;
    filtro por estado; paginación; 401 y 403.
  - **Fuera de alcance:** funciones del panel (EN-06).

### [EN-06] Cambio de estado con trazabilidad

- **Asignado:** Enderson · **Etiquetas:** backend, HU-11, HU-12 · **Iteración:** Sprint 2 · **Estimación:** 5
- [ ] Funciones de servidor para el panel: pendientes con búsqueda y cambio de estado con `withRole('sales', 'admin')`
- [ ] Validar la transición según EN-02 y escribir el historial en la misma transacción
- **Criterio de aceptación:** una transición no permitida se rechaza y no deja rastro parcial.
- **Para el agente:**
  - **Lee:** `docs/reglas-de-negocio.md` (EN-02; si no existe, `especificacion.md` §2 y dilo en el
    PR), `especificacion.md` §4 (`changeStatusSchema`, cancelación del cliente) y §5.
  - **Archivos:** `src/features/requests/request-status.ts` y su `.test.ts` (`canTransition`, una
    prueba por fila permitida y al menos tres prohibidas), `src/features/requests/requests.functions.ts`
    (`listRequests`, `getRequest`, `changeRequestStatus`), `src/server/requests/requests.service.ts`
    (`changeStatus(user, input)` en transacción), `src/routes/api/v1/requests.$requestId.cancel.ts`,
    pruebas `*.db.test.ts` del servicio.
  - **Comportamiento:** transición no válida → error con código `invalid_transition` (409 en la API)
    sin cambiar nada; observación vacía de ventas → error de validación; `updated_at` se actualiza;
    el gancho de aviso queda como una función que se inyecta (EN-07 la implementa).
  - **Fuera de alcance:** la pantalla del panel (BR-05) y el envío real de avisos (EN-07).

### [BR-04] App: mis solicitudes y detalle con historial

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-08, HU-09 · **Iteración:** Sprint 2 · **Estimación:** 3
- [ ] Pestaña Solicitudes con filtro por estado y estados en texto
- [ ] Detalle con línea de tiempo del historial
- **Criterio de aceptación:** el historial coincide con los cambios registrados.
- **Para el agente:**
  - **Lee:** `.claude/skills/build-mobile-screen/SKILL.md`, `especificacion.md` §2 (textos de
    estado), §4 (contratos de lista y detalle) y §6.
  - **Archivos:** `mobile/src/features/requests/data/requests.api.ts` (`fetchRequests`,
    `fetchRequest`, `cancelRequest`) y `requests.queries.ts`; `requests-screen.tsx` con filtro por
    estado (`FilterMenu`), filas con referencia, fecha, número de productos y estado en texto, carga
    al bajar y `StateView` para vacío y error; `mobile/src/app/requests/[requestId].tsx` y
    `request-detail-screen.tsx` con líneas, comentario y línea de tiempo; botón «Cancelar solicitud»
    solo si `canTransition` lo permite al cliente.
  - **Pruebas:** dominio de la línea de tiempo (orden y textos) si hay lógica; en la app, crear una
    solicitud, cambiarle el estado desde el panel y ver el cambio al volver a la pantalla.
  - **Depende de:** EN-05 (y EN-06 para cancelar).

### [BR-05] Panel web: solicitudes para ventas

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-11, HU-12 · **Iteración:** Sprint 2 · **Estimación:** 5
- [ ] `/dashboard/requests`: pendientes, búsqueda por referencia o cliente
- [ ] Cambio de estado con observación obligatoria; la fila se actualiza sin recargar
- **Criterio de aceptación:** el cambio se ve de inmediato en el panel y en la app.
- **Para el agente:**
  - **Lee:** `.claude/skills/add-route/SKILL.md`, `.claude/skills/build-ui/SKILL.md`,
    `especificacion.md` §2, §5 y §7; la referencia de forma es `src/routes/_site/catalog.tsx`.
  - **Archivos:** `src/routes/dashboard/requests.tsx` (reemplaza `ModulePlaceholder`; `q`, `status`
    y `page` en la URL con `validateSearch`), `src/features/requests/requests.queries.ts`,
    componentes en `src/features/requests/components/` (tabla, panel lateral con historial,
    formulario de cambio de estado que solo ofrece transiciones válidas según `canTransition`).
  - **Comportamiento:** tras cambiar el estado, invalida la lista y el detalle; el error aparece junto
    al campo de observación; estados vacíos y de carga diseñados; funciona en claro y oscuro.
  - **Depende de:** EN-06.

### [LU-07] Pruebas del flujo completo y de permisos

- **Asignado:** Luis · **Etiquetas:** calidad · **Iteración:** Sprint 2 · **Estimación:** 3
- [ ] El cliente solicita en la app, ventas cambia el estado en la web, el cliente lo ve
- [ ] Un cliente no puede ver solicitudes ajenas; cantidades inválidas se rechazan
- **Criterio de aceptación:** los casos críticos del plan están automatizados y en verde.
- **Para el agente:**
  - **Archivos:** `e2e/` con Playwright para el panel (iniciar sesión como `ventas@fesa.test`,
    cambiar estado) y `mobile/.maestro/request-flow.yaml` para la app (crear solicitud, ver su
    estado); pruebas de permisos como `*.db.test.ts` contra la API (`cliente` de otra empresa → 404,
    cantidad 0 → 400).
  - **Lee:** `docs/testing/test-plan.md` (LU-06) y `especificacion.md` §1, §2 y §4.
  - **Listo cuando:** los casos marcados como críticos en el plan corren con un comando documentado en
    `docs/testing/` y están en verde.

---

## Sprint 3 · 13–26 ene · Avisos y administración (HU-02, HU-03, HU-10, HU-13, HU-14)

### [EN-07] Notificaciones push al cambiar el estado

- **Asignado:** Enderson · **Etiquetas:** backend, HU-10 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] `POST /api/v1/push-tokens` guarda el token del dispositivo del usuario
- [ ] Al cambiar el estado, enviar el aviso con el servicio de Expo Push al cliente de esa solicitud
- **Criterio de aceptación:** el aviso llega solo a los dispositivos del cliente correcto.
- **Para el agente:**
  - **Lee:** `especificacion.md` §4 (`pushTokenSchema`, `POST /api/v1/push-tokens`) y §8; la
    documentación vigente de Expo Push.
  - **Archivos:** `src/features/notifications/notifications.schema.ts`,
    `src/routes/api/v1/push-tokens.ts` (guarda o reasigna el token al usuario de la sesión, 204),
    `src/server/notifications/push.service.ts` (`notifyStatusChange(requestId)` con el envío
    inyectable), conexión con el gancho que dejó EN-06, pruebas `*.db.test.ts` con un envío falso.
  - **Pruebas:** el aviso se arma solo con los tokens de la empresa dueña; `DeviceNotRegistered`
    borra el token; un fallo de Expo no revierte el cambio de estado.
  - **Fuera de alcance:** la app (BR-06).

### [BR-06] App: permiso de avisos, apertura desde el aviso y registro

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-02, HU-10 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] Pedir permiso después del primer envío, con una explicación previa
- [ ] Tocar el aviso abre la solicitud; registro de cuenta desde la app
- **Criterio de aceptación:** sin permiso la app funciona igual.
- **Para el agente:**
  - **Lee:** `.claude/skills/build-mobile-screen/SKILL.md`, `especificacion.md` §6 y §8, backlog
    HU-02 y HU-10, la documentación vigente de `expo-notifications`.
  - **Archivos:** `mobile/src/features/notifications/` (domain: cuándo pedir permiso; data: obtener el
    token y `POST /api/v1/push-tokens`; presentation: pantalla previa que explica el aviso), manejo
    del toque que navega a `/requests/<requestId>`; `mobile/src/app/sign-up.tsx` y
    `features/auth/presentation/sign-up-screen.tsx` con nombre, correo y contraseña de 10+
    caracteres (`signUpSchema` y `PASSWORD_MIN_LENGTH` ya existen en
    `src/features/auth/auth.schema.ts`; Better Auth crea la cuenta con rol `customer`).
  - **Pruebas:** dominio del permiso (no pedir antes del primer envío, no repetir tras negarlo); en un
    teléfono real, recibir el aviso y abrir la solicitud tocándolo.
  - **Depende de:** EN-07. El registro no depende de nada.

### [EN-08] Roles, productos y clientes

- **Asignado:** Enderson · **Etiquetas:** backend, HU-03, HU-13, HU-14 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] Cambiar rol, crear/editar/desactivar productos y clientes, vincular usuarios; todo con `withRole('admin')`
- **Criterio de aceptación:** solo un administrador puede ejecutarlas (probado).
- **Para el agente:**
  - **Lee:** `.claude/skills/add-server-function/SKILL.md`, `especificacion.md` §1 y §5 (nombres de
    funciones, archivos y middleware de cada una).
  - **Archivos:** `src/features/{users,products,customers}/*.schema.ts` y `*.functions.ts`,
    repositorios en `src/server/{users,products,customers}/`, pruebas `*.db.test.ts`.
  - **Reglas:** `sku` y `tax_id` únicos con error claro por campo; precio ≥ 0; desactivar nunca
    borra; un administrador no puede quitarse a sí mismo el rol `admin`; un usuario `customer` debe
    quedar vinculado a una empresa activa, y `sales`/`admin` no tienen empresa.
  - **Pruebas:** cada función rechaza a `customer` y a `sales` cuando es solo de `admin`; los casos
    de unicidad y el de quitarse el propio rol.

### [BR-07] Panel web: administración

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-03, HU-13, HU-14 · **Iteración:** Sprint 3 · **Estimación:** 5
- [ ] `/dashboard/users`, `/dashboard/products` y `/dashboard/customers`
- **Criterio de aceptación:** cada formulario valida con el contrato compartido y muestra el error junto al campo.
- **Para el agente:**
  - **Lee:** `.claude/skills/add-route/SKILL.md`, `.claude/skills/build-ui/SKILL.md`,
    `especificacion.md` §1 (ventas ve, solo admin edita) y §7.
  - **Archivos:** las tres rutas en `src/routes/dashboard/` (reemplazan `ModulePlaceholder`),
    `*.queries.ts` y componentes en `src/features/{users,products,customers}/components/`.
  - **Comportamiento:** búsqueda y página en la URL; crear y editar en un diálogo con `Field`;
    desactivar con confirmación; los controles de edición no se muestran a `sales`.
  - **Depende de:** EN-08.

### [OL-05] Búsqueda eficiente y datos ampliados

- **Asignado:** Oliver · **Etiquetas:** base de datos, HU-04 · **Iteración:** Sprint 3 · **Estimación:** 3
- [ ] Índice para búsqueda por nombre y código, verificado con `EXPLAIN`
- [ ] Al menos 200 productos ficticios en el seed
- **Criterio de aceptación:** la búsqueda usa el índice.
- **Para el agente:** la búsqueda actual usa `ILIKE '%término%'` sobre `name` y `sku`
  (`catalog.repository.ts`), que un índice B-tree no acelera. Usar la extensión `pg_trgm` con
  índices GIN `gin_trgm_ops` en `products.name` y `products.sku`, creados desde la migración de
  Drizzle. Generar los 200 productos de forma determinista en `scripts/seed.ts` (sin fotos nuevas).
  Pegar en el PR el `EXPLAIN ANALYZE` antes y después.

---

## Sprint 4 · 27 ene–9 feb · Reportes y cierre (HU-15)

### [EN-09] Reportes comerciales

- **Asignado:** Enderson · **Etiquetas:** backend, HU-15 · **Iteración:** Sprint 4 · **Estimación:** 3
- [ ] Solicitudes por estado, por período y por cliente
- **Criterio de aceptación:** los totales coinciden con una consulta SQL manual.
- **Para el agente:** `getRequestReport` según `especificacion.md` §5 (entrada `{ from, to }`,
  salida `byStatus`, `byCustomer`, `total`), con `withRole('admin')`. Las fechas se interpretan en
  `America/Santo_Domingo` y `to` incluye el día completo. Prueba `*.db.test.ts` que compara con una
  consulta SQL escrita a mano sobre los mismos datos.

### [BR-08] Panel web: reportes

- **Asignado:** Brahiam · **Etiquetas:** frontend, HU-15 · **Iteración:** Sprint 4 · **Estimación:** 3
- [ ] `/dashboard/reports` con filtros de período y totales por estado
- **Criterio de aceptación:** solo administradores acceden.
- **Para el agente:** en `src/features/dashboard/navigation.ts`, `reports.roles` pasa de `staff` a
  `['admin']` (§1) y se actualiza `navigation.test.ts`. La ruta lee `from` y `to` de la URL (por
  defecto, el mes en curso), muestra el total, una tabla por estado con su texto y una por cliente.
  Depende de EN-09.

### [OL-06] Respaldo y recuperación

- **Asignado:** Oliver · **Etiquetas:** base de datos · **Iteración:** Sprint 4 · **Estimación:** 2
- [ ] Procedimiento de respaldo y restauración en Neon, probado una vez y entregado a Luis
- **Criterio de aceptación:** una restauración de prueba recupera los datos.

### [LU-08] Informe de pruebas, guía de uso y APK final

- **Asignado:** Luis · **Etiquetas:** documentación, entrega · **Iteración:** Sprint 4 · **Estimación:** 5
- [ ] Informe con casos ejecutados, resultados y defectos por severidad
- [ ] Guía de uso por rol con capturas (app y panel) y APK final
- **Criterio de aceptación:** al menos 90 % de casos aprobados y ningún defecto crítico abierto.
