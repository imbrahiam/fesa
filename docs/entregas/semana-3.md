# Semana 3 · Clínica técnica

**Cierre:** martes 15 de diciembre de 2026, 23:58. Entrega un solo integrante (Brahiam).

| Entregable en Moodle                                   | Responsable | Fuente                                                 | Listo para revisión |
| ------------------------------------------------------ | ----------- | ------------------------------------------------------ | ------------------- |
| 1. `Ficha_Clinica_Tecnica_Semana_3.docx` (obligatorio) | Luis        | Este archivo                                           | 13 dic              |
| 2. Backlog ajustado (hubo cambios)                     | Oliver      | [`../backlog.md`](../backlog.md) y captura del tablero | 6 dic               |
| 3. Arquitectura de 1 página (obligatorio)              | Luis        | [`arquitectura.md`](arquitectura.md)                   | 13 dic              |
| 4. Enlace al repositorio (obligatorio)                 | Brahiam     | README y carpeta `mobile/` ya en `main`                | listo               |

El commit pedido por el curso ("Configura estructura del proyecto posterior a clínica técnica
Semana 3") es el PR que creó `mobile/`; su título en `main` lleva ese texto.

---

## Contenido de la ficha, sección por sección

Copiar el texto en la tabla correspondiente del Word. Lo que está entre corchetes lo completa Luis.

### 1. Datos del equipo

| Campo                                 | Valor                                                                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Nombre del proyecto                   | Plataforma de Gestión Comercial y Pedidos para FESA, SRL (aplicación móvil y panel web)                                       |
| Nombre del equipo                     | FESA Digital (Grupo A)                                                                                                        |
| Integrantes presentes                 | Brahiam Isaí Montero Santillán, Luis Margarin, Oliver Leo, Enderson Estrella (con matrícula, como en la ficha de la Semana 2) |
| Fecha de la sesión                    | [fecha de la clínica]                                                                                                         |
| Facilitador o experto invitado        | [nombre del experto]                                                                                                          |
| Stack tecnológico definido (Semana 2) | Web: React + TypeScript (TanStack Start sobre Vite), Node.js + TypeScript, PostgreSQL (Neon), Git + GitHub y Trello, Vercel   |

### 2. Resumen de la exposición (llenar antes de exponer; guion de 5 minutos)

**2.1 Problema y usuarios**

- **¿Qué problema resuelve la app?** Las solicitudes de cotización y los pedidos de los clientes de
  FESA llegan por varios canales (llamadas, mensajes, correo) y no quedan registrados en un solo lugar con
  referencia, responsable y estado. El cliente no sabe en qué va su solicitud y FESA no puede medir
  su atención.
- **¿A quiénes afecta?** A los clientes mayoristas (ferreterías y constructoras) y al personal
  comercial que atiende las solicitudes.
- **¿Por qué es relevante?** Cada solicitud perdida o atendida tarde es una venta perdida; un
  registro único con historial da trazabilidad y permite medir tiempos.
- **Usuarios principales:** clientes mayoristas (app móvil) y personal de ventas (panel web).
- **Usuarios secundarios:** administradores de FESA (catálogo, clientes, usuarios y reportes).

**2.2 Stack tecnológico y justificación**

- **Lenguaje / Framework:** TypeScript. App móvil con Expo SDK 58 (React Native) y Expo Router;
  servidor Node.js con TanStack Start (API `/api/v1` y panel web).
- **Base de datos / Persistencia:** PostgreSQL 18 con Drizzle ORM (Neon en la nube); en el teléfono,
  la sesión en almacenamiento seguro (`expo-secure-store`) y caché de consultas con TanStack Query.
- **Entorno de desarrollo:** Visual Studio Code, Node 26, pnpm, Docker (PostgreSQL local), Expo Go
  en el teléfono o emulador Android, GitHub con integración continua.
- **¿Por qué eligieron este stack?** Un solo lenguaje en la app, la API y la validación (contratos
  Zod compartidos); Expo permite probar en el teléfono sin compilar y generar el APK en la nube; se
  reutiliza la base de datos, la autenticación y las reglas ya construidas. Todo es gratuito.
- **¿El equipo tiene experiencia previa?** Algunos integrantes (React y TypeScript sí; React Native
  es nuevo para la mayoría).
- **Dudas técnicas:** cómo manejar la sesión segura en el teléfono; cómo enviar notificaciones push
  sin servidor propio de avisos; cómo entregar un APK sin cuenta de Google Play.

**2.3 Funcionalidades y alcance**

- **Funcionalidad central:** el cliente envía una solicitud de cotización o pedido desde el teléfono,
  recibe una referencia única y sigue su estado.
- **Funcionalidades secundarias:** catálogo con búsqueda y filtros, historial de cambios, avisos
  push al cambiar el estado, panel de ventas para atender, administración de productos, clientes y
  usuarios, reportes básicos.
- **¿Qué NO incluirá esta versión?** Pagos y facturación, conexión con el inventario o ERP de FESA,
  chat, publicación en las tiendas (se entrega APK), modo sin conexión.
- **Número de historias de usuario:** 15 (ver `docs/backlog.md`).
- **Pantallas principales:** App: Catálogo, Detalle de producto, Inicio de sesión, Nueva solicitud,
  Mis solicitudes, Detalle con historial, Cuenta. Web: Solicitudes pendientes, Productos, Clientes,
  Usuarios, Reportes.

**2.4 Arquitectura propuesta**

- **Patrón:** Clean Architecture por módulos (presentación, datos y dominio en cada módulo).
- **Estructura de carpetas:** `mobile/src/app` (rutas), `mobile/src/features/<módulo>/{domain,data,presentation}`,
  `mobile/src/components/ui`, `mobile/src/core`; servidor en `src/` (API, servicios, repositorios, base de datos).
- **Reparto del desarrollo:** por capa: Brahiam app y panel web, Enderson API y reglas, Oliver base
  de datos y diseño, Luis calidad, pruebas y entrega. `ownership.json` y la CI impiden tocar la capa
  de otro.
- **Herramientas de colaboración:** GitHub (repositorio, PR con revisión, Actions y Projects como tablero).

**2.5 Principal duda o desafío**

- **¿Qué les preocupa más?** Pasar de web a móvil sin perder tiempo: que el equipo aprenda React
  Native y que el alcance quepa en 8 semanas.
- **¿Dónde necesitan más orientación?** Si la arquitectura por módulos es adecuada para una app de
  este tamaño, y cómo probar la app (pruebas automáticas en móvil y entrega del APK).

### 3. Diagnóstico recibido (durante o justo después de la clínica)

Una fila por criterio. Anotar lo que diga el experto con sus palabras, el color que el equipo le
asigna y una nota de qué se hará.

| Criterio               | Qué preguntar o escuchar                                         | Nota del equipo sugerida si es 🟡 o 🔴                          |
| ---------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- |
| Viabilidad técnica     | ¿Expo + Node + PostgreSQL es adecuado? ¿Riesgo con React Native? | Se reutiliza el servidor; la app ya compila y corre en Expo Go. |
| Realismo del alcance   | ¿15 historias caben en 8 semanas?                                | Prioridad MoSCoW; reportes y registro pueden pasar a una v2.    |
| Coherencia del backlog | ¿Las historias son claras y priorizadas?                         | Criterios de aceptación por historia en `docs/backlog.md`.      |
| Riesgos identificados  | ¿Faltan riesgos?                                                 | Curva de React Native, disponibilidad de FESA, push.            |
| Arquitectura propuesta | ¿Clean por módulos es demasiado o adecuado?                      | Tres capas simples por módulo, sin inyección de dependencias.   |
| Preparación del equipo | ¿Roles claros? ¿Compromiso?                                      | Responsables por capa y tablero con fechas.                     |

**Recomendaciones textuales:** copiar todo lo que diga el experto, aunque no encaje en la tabla.

### 4. Ajustes decididos

**4.1 Stack:** ¿Mantienen el stack? **Parcialmente.**

- **Qué cambia:** la interfaz para clientes pasa de web a aplicación móvil con Expo (React Native).
  El servidor TanStack Start se mantiene como API (`/api/v1`) y panel web para ventas y
  administración. Trello se reemplaza por GitHub Projects. Se agrega EAS Build para generar el APK.
- **Razón:** el curso pide una aplicación móvil; Expo usa el mismo lenguaje y las mismas
  validaciones que ya tenemos, así que no se pierde lo construido. El tablero junto al código une
  issues, ramas y PR.

**4.2 Alcance**

- **¿Recortan algo?** Reportes (HU-15) pasa a "Podría" en el último sprint; el registro desde la
  app (HU-02) baja a "Debería".
- **¿Agregan algo?** HU-10: aviso push al cliente cuando cambia el estado de su solicitud (RF-12).
- **¿El backlog necesita ajustes?** Sí; se adjunta el backlog actualizado (`docs/backlog.md` y
  captura del tablero).

**4.3 Arquitectura**

- **¿Cambian el patrón?** Se define Clean Architecture por módulos para la app; el servidor mantiene
  su separación en rutas, servicios y repositorios.
- **¿Ajustan la estructura de carpetas?** Sí: nueva carpeta `mobile/` con `app`, `features`,
  `components` y `core`.
- **Razón:** separar pantallas, datos y reglas permite que cada integrante trabaje en su parte, probar
  las reglas sin teléfono y cambiar la API sin tocar las pantallas.

**4.4 Roles**

- **¿Rotan o ajustan roles?** Se ajustan, sin rotar.
- **Nueva distribución:** Brahiam: líder, app móvil y panel web. Enderson: analista funcional, API,
  reglas de negocio y avisos push. Oliver: base de datos, diseño de pantallas móviles y tablero
  del proyecto (GitHub Projects).
  Luis: calidad (pruebas en móvil), documentación, servidor de pruebas y APK.

### 5. Aprendizajes (cada integrante)

Cada quien responde las cuatro preguntas con lo que escuchó (tarea EQ-02) y se las envía a Luis.
Integrante 1: Brahiam Montero · 2: Enderson Estrella · 3: Oliver Leo · 4: Luis Margarin. La fila
del integrante 5 queda "No aplica (equipo de 4)".

### 6. Compromisos para la Semana 4

| #   | Tarea                                                          | Responsable | Fecha límite |
| --- | -------------------------------------------------------------- | ----------- | ------------ |
| 1   | Actualizar backlog con los ajustes acordados (GitHub Projects) | Oliver      | 6 dic        |
| 2   | Crear/ajustar repositorio con la estructura definida           | Brahiam     | 2 dic ☑      |
| 3   | Documentar la arquitectura final del proyecto                  | Luis        | 13 dic       |
| 4   | Leer material de Moodle sobre diseño de base de datos          | Todos       | 9 dic        |
| 5   | Estados y transiciones de una solicitud                        | Enderson    | 8 dic        |
| 6   | Diagrama ER, diccionario de datos y script de la base          | Oliver      | 12 dic       |
| 7   | Prototipo navegable e inventario de pantallas                  | Brahiam     | 12 dic       |

Firmas: los cuatro integrantes, con fecha.

### 7. Notas adicionales

Lo que el experto deje por escrito o cualquier observación que no cupo arriba. Si no hubo, escribir
"Sin notas adicionales".

### 8. Lista de verificación

Marcar cada casilla al terminar. Las firmas van en la sección 6 y en "Aprobación del equipo".
