# Arquitectura · FESA Digital (Grupo A)

Documento de una página para Moodle (Semana 3). Luis lo pasa a Word o PDF y redibuja el diagrama.

**Proyecto:** Plataforma de Gestión Comercial y Pedidos para FESA, SRL · **Repositorio:** [enlace]

## Patrón elegido: Clean Architecture por módulos

La aplicación se divide en módulos del negocio (catálogo, solicitudes, cuenta) y cada módulo en tres
capas con dependencias hacia adentro:

| Capa             | Qué contiene                                                  | Ejemplo en el repositorio                                     |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| **Presentación** | Pantallas y componentes; muestran estados y reciben acciones. | `mobile/src/features/catalog/presentation/catalog-screen.tsx` |
| **Datos**        | Llamadas a la API, caché y validación de respuestas.          | `mobile/src/features/catalog/data/catalog.api.ts`             |
| **Dominio**      | Tipos y reglas puras, sin interfaz ni red; con pruebas.       | `mobile/src/features/requests/domain/request-form.ts`         |

Los contratos (esquemas Zod) se comparten entre la app, el panel web y la API, de modo que una
solicitud se valida igual en el teléfono y en el servidor.

## Diagrama de capas y componentes

```
 App móvil (Expo, React Native)                 Panel web (TanStack Start)
 ┌──────────────────────────────┐               ┌───────────────────────────┐
 │ Presentación: pantallas      │               │ Ventas y administración   │
 │   ↓                          │               └─────────────┬─────────────┘
 │ Datos: API + caché           │──HTTPS/JSON──┐              │ funciones de servidor
 │   ↓                          │  + sesión     ▼              ▼
 │ Dominio: tipos y reglas      │        ┌────────────────────────────────┐
 └──────────────────────────────┘        │ Servidor Node.js (Nitro)       │
             ▲                           │ API /api/v1 · Better Auth      │
             │ contratos Zod compartidos │   ↓ servicios y reglas         │
             └───────────────────────────│   ↓ repositorios (Drizzle ORM) │
                                         └───────────────┬────────────────┘
                                                         ▼
                                         PostgreSQL (Neon) · imágenes en S3
```

## Estructura de carpetas

```
mobile/src/
  app/                    Rutas (Expo Router): (tabs)/ catálogo, solicitudes, cuenta;
                          product/[productId], requests/new, sign-in
  features/<módulo>/
    domain/               Tipos y reglas
    data/                 API y consultas
    presentation/         Pantallas y componentes
  components/ui/          Componentes base reutilizables
  core/                   Configuración, HTTP, sesión, caché, tema
src/                      Servidor y panel web
  routes/api/v1/          API para la app
  features/<módulo>/      Contratos (*.schema.ts) y funciones de servidor
  server/                 Reglas, repositorios, autenticación; db/ esquema
drizzle/                  Migraciones SQL
messages/es.json          Textos en español de la app y la web
```

## Justificación

Elegimos Clean Architecture por módulos porque separa lo que cambia por razones distintas: las
pantallas cambian con el diseño, los datos con la API y las reglas con el negocio de FESA. Así cada
integrante trabaja en su capa sin pisar a los demás (lo verifica `ownership.json` en cada commit),
las reglas se prueban sin teléfono ni servidor, y la app y la web reutilizan los mismos contratos y
la misma API. Frente a MVC o MVVM puro, agrega poca estructura (tres carpetas por módulo, sin
inyección de dependencias) y escala bien para las 15 historias del backlog; agregar un módulo nuevo
es repetir la forma de `features/catalog`.
